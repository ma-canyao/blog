import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// 获取所有激活的音乐（公开）
router.get('/', async (req, res) => {
  try {
    const [tracks] = await pool.execute(
      `SELECT * FROM music_tracks
       WHERE is_active = true
       ORDER BY order_index ASC, created_at DESC`
    );

    res.json({ success: true, data: tracks });
  } catch (error) {
    console.error('获取音乐列表失败:', error);
    res.status(500).json({ success: false, message: '获取音乐列表失败' });
  }
});

// 获取所有音乐（管理员）
router.get('/all', authenticateToken, isAdmin, async (req, res) => {
  try {
    const [tracks] = await pool.execute(
      `SELECT m.*, u.username as added_by_name
       FROM music_tracks m
       LEFT JOIN users u ON m.added_by = u.id
       ORDER BY m.order_index ASC, m.created_at DESC`
    );

    res.json({ success: true, data: tracks });
  } catch (error) {
    console.error('获取音乐列表失败:', error);
    res.status(500).json({ success: false, message: '获取音乐列表失败' });
  }
});

// 添加音乐（管理员）
router.post('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { title, artist, cover, audio_url, order_index = 0 } = req.body;

    if (!title || !audio_url) {
      return res.status(400).json({ success: false, message: '标题和音频链接不能为空' });
    }

    const [result] = await pool.execute(
      `INSERT INTO music_tracks (title, artist, cover, audio_url, order_index, added_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, artist, cover, audio_url, order_index, req.userId]
    );

    res.json({
      success: true,
      data: { id: result.insertId, title }
    });
  } catch (error) {
    console.error('添加音乐失败:', error);
    res.status(500).json({ success: false, message: '添加音乐失败' });
  }
});

// 更新音乐（管理员）
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { title, artist, cover, audio_url, order_index, is_active } = req.body;
    const updates = [];
    const values = [];

    if (title !== undefined) { updates.push('title = ?'); values.push(title); }
    if (artist !== undefined) { updates.push('artist = ?'); values.push(artist); }
    if (cover !== undefined) { updates.push('cover = ?'); values.push(cover); }
    if (audio_url !== undefined) { updates.push('audio_url = ?'); values.push(audio_url); }
    if (order_index !== undefined) { updates.push('order_index = ?'); values.push(order_index); }
    if (is_active !== undefined) { updates.push('is_active = ?'); values.push(is_active); }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: '没有要更新的字段' });
    }

    values.push(req.params.id);

    await pool.execute(
      `UPDATE music_tracks SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ success: true, message: '音乐更新成功' });
  } catch (error) {
    console.error('更新音乐失败:', error);
    res.status(500).json({ success: false, message: '更新音乐失败' });
  }
});

// 批量更新音乐顺序（管理员）
router.put('/reorder/batch', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { tracks } = req.body; // [{ id, order_index }, ...]

    if (!Array.isArray(tracks)) {
      return res.status(400).json({ success: false, message: '参数格式错误' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      for (const track of tracks) {
        await connection.execute(
          'UPDATE music_tracks SET order_index = ? WHERE id = ?',
          [track.order_index, track.id]
        );
      }

      await connection.commit();
      res.json({ success: true, message: '顺序更新成功' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('更新顺序失败:', error);
    res.status(500).json({ success: false, message: '更新顺序失败' });
  }
});

// 删除音乐（管理员）
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    await pool.execute('DELETE FROM music_tracks WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: '音乐删除成功' });
  } catch (error) {
    console.error('删除音乐失败:', error);
    res.status(500).json({ success: false, message: '删除音乐失败' });
  }
});

export default router;
