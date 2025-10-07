import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// 获取所有激活的友情链接（公开）
router.get('/', async (req, res) => {
  try {
    const [links] = await pool.execute(
      `SELECT id, name, url, logo, description, category, order_index
       FROM friend_links
       WHERE is_active = true
       ORDER BY order_index ASC, created_at DESC`
    );

    res.json({ success: true, data: links });
  } catch (error) {
    console.error('获取友情链接失败:', error);
    res.status(500).json({ success: false, message: '获取友情链接失败' });
  }
});

// 检查是否有友情链接（公开）
router.get('/check', async (req, res) => {
  try {
    const [result] = await pool.execute(
      `SELECT COUNT(*) as count FROM friend_links WHERE is_active = true`
    );

    res.json({ 
      success: true, 
      data: { 
        hasLinks: result[0].count > 0,
        count: result[0].count 
      } 
    });
  } catch (error) {
    console.error('检查友情链接失败:', error);
    res.status(500).json({ success: false, message: '检查友情链接失败' });
  }
});

// 获取所有友情链接（管理员）
router.get('/all', authenticateToken, isAdmin, async (req, res) => {
  try {
    const [links] = await pool.execute(
      `SELECT fl.*, u.username as added_by_name
       FROM friend_links fl
       LEFT JOIN users u ON fl.added_by = u.id
       ORDER BY fl.order_index ASC, fl.created_at DESC`
    );

    res.json({ success: true, data: links });
  } catch (error) {
    console.error('获取友情链接失败:', error);
    res.status(500).json({ success: false, message: '获取友情链接失败' });
  }
});

// 添加友情链接（管理员）
router.post('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { name, url, logo, description, category, order_index = 0 } = req.body;

    if (!name || !url) {
      return res.status(400).json({ success: false, message: '网站名称和链接不能为空' });
    }

    const [result] = await pool.execute(
      `INSERT INTO friend_links (name, url, logo, description, category, order_index, added_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, url, logo, description, category, order_index, req.userId]
    );

    res.json({
      success: true,
      data: { id: result.insertId, name }
    });
  } catch (error) {
    console.error('添加友情链接失败:', error);
    res.status(500).json({ success: false, message: '添加友情链接失败' });
  }
});

// 更新友情链接（管理员）
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { name, url, logo, description, category, order_index, is_active } = req.body;
    const updates = [];
    const values = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (url !== undefined) { updates.push('url = ?'); values.push(url); }
    if (logo !== undefined) { updates.push('logo = ?'); values.push(logo); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (category !== undefined) { updates.push('category = ?'); values.push(category); }
    if (order_index !== undefined) { updates.push('order_index = ?'); values.push(order_index); }
    if (is_active !== undefined) { updates.push('is_active = ?'); values.push(is_active); }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: '没有要更新的字段' });
    }

    values.push(req.params.id);

    await pool.execute(
      `UPDATE friend_links SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ success: true, message: '友情链接更新成功' });
  } catch (error) {
    console.error('更新友情链接失败:', error);
    res.status(500).json({ success: false, message: '更新友情链接失败' });
  }
});

// 删除友情链接（管理员）
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    await pool.execute('DELETE FROM friend_links WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: '友情链接删除成功' });
  } catch (error) {
    console.error('删除友情链接失败:', error);
    res.status(500).json({ success: false, message: '删除友情链接失败' });
  }
});

export default router;

