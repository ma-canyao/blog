import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 所有收藏相关的接口都需要登录
router.use(authenticateToken);

// 获取我的收藏列表
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 修复：直接拼接 LIMIT 和 OFFSET，避免参数绑定问题
    const sql = `
      SELECT 
        bp.*,
        u.username as author_name,
        u.avatar as author_avatar,
        f.created_at as favorited_at
      FROM favorites f
      JOIN blog_posts bp ON f.post_id = bp.id
      LEFT JOIN users u ON bp.user_id = u.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const favorites = await query(sql, [req.userId]);

    // 获取总数
    const [{ total }] = await query(
      'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
      [req.userId]
    );

    res.json({
      success: true,
      data: {
        favorites,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取收藏列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏列表失败'
    });
  }
});

// 收藏文章
router.post('/:postId', async (req, res) => {
  try {
    const { postId } = req.params;

    // 检查文章是否存在
    const posts = await query(
      'SELECT id FROM blog_posts WHERE id = ?',
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    // 检查是否已收藏
    const existing = await query(
      'SELECT id FROM favorites WHERE user_id = ? AND post_id = ?',
      [req.userId, postId]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: '已经收藏过此文章'
      });
    }

    // 添加收藏
    await query(
      'INSERT INTO favorites (user_id, post_id) VALUES (?, ?)',
      [req.userId, postId]
    );

    // 更新文章的收藏计数 +1
    await query(
      'UPDATE blog_posts SET favorite_count = favorite_count + 1 WHERE id = ?',
      [postId]
    );

    res.json({
      success: true,
      message: '收藏成功'
    });
  } catch (error) {
    console.error('收藏文章错误:', error);
    res.status(500).json({
      success: false,
      message: '收藏失败'
    });
  }
});

// 取消收藏
router.delete('/:postId', async (req, res) => {
  try {
    const { postId } = req.params;

    const result = await query(
      'DELETE FROM favorites WHERE user_id = ? AND post_id = ?',
      [req.userId, postId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '未找到收藏记录'
      });
    }

    // 更新文章的收藏计数 -1（确保不会小于0）
    await query(
      'UPDATE blog_posts SET favorite_count = GREATEST(favorite_count - 1, 0) WHERE id = ?',
      [postId]
    );

    res.json({
      success: true,
      message: '取消收藏成功'
    });
  } catch (error) {
    console.error('取消收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '取消收藏失败'
    });
  }
});

// 检查是否已收藏
router.get('/check/:postId', async (req, res) => {
  try {
    const { postId } = req.params;

    const favorites = await query(
      'SELECT id FROM favorites WHERE user_id = ? AND post_id = ?',
      [req.userId, postId]
    );

    res.json({
      success: true,
      data: {
        is_favorited: favorites.length > 0
      }
    });
  } catch (error) {
    console.error('检查收藏状态错误:', error);
    res.status(500).json({
      success: false,
      message: '检查收藏状态失败'
    });
  }
});

export default router;

