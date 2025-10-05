import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 获取随机语录（公开接口，无需登录）
router.get('/random', async (req, res) => {
  try {
    const quotes = await query(
      'SELECT id, content, author FROM quotes WHERE is_active = 1 ORDER BY RAND() LIMIT 1'
    );

    if (quotes.length === 0) {
      return res.status(404).json({
        success: false,
        message: '暂无可用语录'
      });
    }

    res.json({
      success: true,
      data: quotes[0]
    });
  } catch (error) {
    console.error('获取随机语录错误:', error);
    res.status(500).json({
      success: false,
      message: '获取语录失败'
    });
  }
});

// 获取所有语录（需要登录）
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, active_only = false } = req.query;
    const offset = (page - 1) * limit;

    let sql = 'SELECT id, content, author, is_active, created_at FROM quotes';
    const params = [];

    if (active_only === 'true') {
      sql += ' WHERE is_active = 1';
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const quotes = await query(sql, params);

    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM quotes';
    if (active_only === 'true') {
      countSql += ' WHERE is_active = 1';
    }
    const countResult = await query(countSql);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        quotes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取语录列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取语录列表失败'
    });
  }
});

// 创建语录（需要登录）
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { content, author } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: '语录内容不能为空'
      });
    }

    const result = await query(
      'INSERT INTO quotes (content, author) VALUES (?, ?)',
      [content.trim(), author || '佚名']
    );

    res.status(201).json({
      success: true,
      message: '语录创建成功',
      data: {
        id: result.insertId,
        content: content.trim(),
        author: author || '佚名'
      }
    });
  } catch (error) {
    console.error('创建语录错误:', error);
    res.status(500).json({
      success: false,
      message: '创建语录失败'
    });
  }
});

// 更新语录（需要登录）
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, author, is_active } = req.body;

    const updates = [];
    const values = [];

    if (content !== undefined) {
      updates.push('content = ?');
      values.push(content.trim());
    }
    if (author !== undefined) {
      updates.push('author = ?');
      values.push(author);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的内容'
      });
    }

    values.push(id);

    await query(
      `UPDATE quotes SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: '语录更新成功'
    });
  } catch (error) {
    console.error('更新语录错误:', error);
    res.status(500).json({
      success: false,
      message: '更新语录失败'
    });
  }
});

// 删除语录（需要登录）
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    await query('DELETE FROM quotes WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '语录删除成功'
    });
  } catch (error) {
    console.error('删除语录错误:', error);
    res.status(500).json({
      success: false,
      message: '删除语录失败'
    });
  }
});

export default router;

