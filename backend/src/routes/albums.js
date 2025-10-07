import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// 获取所有相册（公开）
router.get('/', async (req, res) => {
  try {
    const [albums] = await pool.execute(
      `SELECT a.*, u.username as creator_name,
       (SELECT COUNT(*) FROM album_photos WHERE album_id = a.id) as photo_count
       FROM albums a
       LEFT JOIN users u ON a.created_by = u.id
       WHERE a.is_public = true
       ORDER BY a.order_index ASC, a.created_at DESC`
    );

    res.json({ success: true, data: albums });
  } catch (error) {
    console.error('获取相册列表失败:', error);
    res.status(500).json({ success: false, message: '获取相册列表失败' });
  }
});

// 获取单个相册详情
router.get('/:slug', async (req, res) => {
  try {
    const [albums] = await pool.execute(
      'SELECT * FROM albums WHERE slug = ?',
      [req.params.slug]
    );

    if (albums.length === 0) {
      return res.status(404).json({ success: false, message: '相册不存在' });
    }

    const album = albums[0];

    // 获取相册图片
    const [photos] = await pool.execute(
      `SELECT ap.*, u.username as uploader_name, u.avatar as uploader_avatar
       FROM album_photos ap
       LEFT JOIN users u ON ap.uploaded_by = u.id
       WHERE ap.album_id = ?
       ORDER BY ap.order_index ASC, ap.created_at DESC`,
      [album.id]
    );

    res.json({
      success: true,
      data: {
        ...album,
        photos
      }
    });
  } catch (error) {
    console.error('获取相册详情失败:', error);
    res.status(500).json({ success: false, message: '获取相册详情失败' });
  }
});

// 创建相册（管理员）
router.post('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { title, description, cover, slug, is_public = true } = req.body;

    if (!title || !slug) {
      return res.status(400).json({ success: false, message: '标题和 slug 不能为空' });
    }

    const [result] = await pool.execute(
      `INSERT INTO albums (title, description, cover, slug, is_public, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, cover, slug, is_public, req.userId]
    );

    res.json({
      success: true,
      data: { id: result.insertId, title, slug }
    });
  } catch (error) {
    console.error('创建相册失败:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: '该 slug 已存在' });
    }
    res.status(500).json({ success: false, message: '创建相册失败' });
  }
});

// 更新相册（管理员）
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { title, description, cover, slug, is_public, order_index } = req.body;
    const updates = [];
    const values = [];

    if (title !== undefined) { updates.push('title = ?'); values.push(title); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (cover !== undefined) { updates.push('cover = ?'); values.push(cover); }
    if (slug !== undefined) { updates.push('slug = ?'); values.push(slug); }
    if (is_public !== undefined) { updates.push('is_public = ?'); values.push(is_public); }
    if (order_index !== undefined) { updates.push('order_index = ?'); values.push(order_index); }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: '没有要更新的字段' });
    }

    values.push(req.params.id);

    await pool.execute(
      `UPDATE albums SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ success: true, message: '相册更新成功' });
  } catch (error) {
    console.error('更新相册失败:', error);
    res.status(500).json({ success: false, message: '更新相册失败' });
  }
});

// 删除相册（管理员）
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    await pool.execute('DELETE FROM albums WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: '相册删除成功' });
  } catch (error) {
    console.error('删除相册失败:', error);
    res.status(500).json({ success: false, message: '删除相册失败' });
  }
});

// 添加图片到相册
router.post('/:albumId/photos', authenticateToken, async (req, res) => {
  try {
    const { name, img, tag, description, date } = req.body;
    const albumId = req.params.albumId;

    // 检查用户是否有权限（管理员或被授权用户）
    const [userInfo] = await pool.execute('SELECT role FROM users WHERE id = ?', [req.userId]);
    const isAdminUser = userInfo[0].role === 'admin';

    if (!isAdminUser) {
      const [permissions] = await pool.execute(
        'SELECT * FROM album_permissions WHERE album_id = ? AND user_id = ? AND can_add_photos = true',
        [albumId, req.userId]
      );

      if (permissions.length === 0) {
        return res.status(403).json({ success: false, message: '没有权限向此相册添加图片' });
      }
    }

    const [result] = await pool.execute(
      `INSERT INTO album_photos (album_id, name, img, tag, description, date, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [albumId, name, img, tag, description, date, req.userId]
    );

    res.json({
      success: true,
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('添加图片失败:', error);
    res.status(500).json({ success: false, message: '添加图片失败' });
  }
});

// 删除图片（管理员或上传者）
router.delete('/:albumId/photos/:photoId', authenticateToken, async (req, res) => {
  try {
    const [userInfo] = await pool.execute('SELECT role FROM users WHERE id = ?', [req.userId]);
    const isAdminUser = userInfo[0].role === 'admin';

    if (!isAdminUser) {
      // 检查是否是上传者
      const [photos] = await pool.execute(
        'SELECT * FROM album_photos WHERE id = ? AND uploaded_by = ?',
        [req.params.photoId, req.userId]
      );

      if (photos.length === 0) {
        return res.status(403).json({ success: false, message: '没有权限删除此图片' });
      }
    }

    await pool.execute('DELETE FROM album_photos WHERE id = ?', [req.params.photoId]);
    res.json({ success: true, message: '图片删除成功' });
  } catch (error) {
    console.error('删除图片失败:', error);
    res.status(500).json({ success: false, message: '删除图片失败' });
  }
});

// 授予用户相册权限（管理员）
router.post('/:albumId/permissions', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { user_id, can_add_photos = true } = req.body;
    const albumId = req.params.albumId;

    await pool.execute(
      `INSERT INTO album_permissions (album_id, user_id, can_add_photos, granted_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE can_add_photos = ?, granted_by = ?, granted_at = CURRENT_TIMESTAMP`,
      [albumId, user_id, can_add_photos, req.userId, can_add_photos, req.userId]
    );

    res.json({ success: true, message: '权限授予成功' });
  } catch (error) {
    console.error('授予权限失败:', error);
    res.status(500).json({ success: false, message: '授予权限失败' });
  }
});

// 撤销用户相册权限（管理员）
router.delete('/:albumId/permissions/:userId', authenticateToken, isAdmin, async (req, res) => {
  try {
    await pool.execute(
      'DELETE FROM album_permissions WHERE album_id = ? AND user_id = ?',
      [req.params.albumId, req.params.userId]
    );

    res.json({ success: true, message: '权限撤销成功' });
  } catch (error) {
    console.error('撤销权限失败:', error);
    res.status(500).json({ success: false, message: '撤销权限失败' });
  }
});

// 获取相册权限列表（管理员）
router.get('/:albumId/permissions', authenticateToken, isAdmin, async (req, res) => {
  try {
    const [permissions] = await pool.execute(
      `SELECT ap.*, u.username, u.email, u.avatar
       FROM album_permissions ap
       JOIN users u ON ap.user_id = u.id
       WHERE ap.album_id = ?`,
      [req.params.albumId]
    );

    res.json({ success: true, data: permissions });
  } catch (error) {
    console.error('获取权限列表失败:', error);
    res.status(500).json({ success: false, message: '获取权限列表失败' });
  }
});

// 检查当前用户是否有上传权限
router.get('/:albumId/check-permission', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const albumId = req.params.albumId;

    // 检查是否是管理员
    const [users] = await pool.execute(
      'SELECT role FROM users WHERE id = ?',
      [userId]
    );

    if (users.length > 0 && users[0].role === 'admin') {
      return res.json({ success: true, data: { canUpload: true, isAdmin: true } });
    }

    // 检查是否有上传权限
    const [permissions] = await pool.execute(
      'SELECT can_add_photos FROM album_permissions WHERE album_id = ? AND user_id = ?',
      [albumId, userId]
    );

    const canUpload = permissions.length > 0 && permissions[0].can_add_photos === 1;
    res.json({ success: true, data: { canUpload, isAdmin: false } });
  } catch (error) {
    console.error('检查权限失败:', error);
    res.status(500).json({ success: false, message: '检查权限失败' });
  }
});

export default router;
