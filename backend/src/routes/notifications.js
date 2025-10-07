import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 获取用户的通知列表
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId; // 修复：使用 req.userId 而不是 req.user.id
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const sql = `
      SELECT 
        n.*,
        u.username as related_username,
        u.avatar as related_user_avatar
      FROM notifications n
      LEFT JOIN users u ON n.related_user_id = u.id
      WHERE n.user_id = ?
      ORDER BY n.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const notifications = await query(sql, [userId]);

    // 获取未读数量
    const [{ unread_count }] = await query(
      'SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );

    res.json({
      success: true,
      data: {
        notifications,
        unread_count,
        pagination: {
          page,
          limit,
          hasMore: notifications.length === limit
        }
      }
    });
  } catch (error) {
    console.error('获取通知列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取通知列表失败'
    });
  }
});

// 标记通知为已读
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId; // 修复：使用 req.userId
    const notificationId = req.params.id;

    await query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [notificationId, userId]
    );

    res.json({
      success: true,
      message: '通知已标记为已读'
    });
  } catch (error) {
    console.error('标记通知已读错误:', error);
    res.status(500).json({
      success: false,
      message: '标记通知已读失败'
    });
  }
});

// 标记所有通知为已读
router.put('/read-all', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId; // 修复：使用 req.userId

    await query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );

    res.json({
      success: true,
      message: '所有通知已标记为已读'
    });
  } catch (error) {
    console.error('标记所有通知已读错误:', error);
    res.status(500).json({
      success: false,
      message: '标记所有通知已读失败'
    });
  }
});

// 创建通知（内部使用）
export async function createNotification(data) {
  try {
    const { userId, type, title, content, link, relatedUserId, relatedCommentId } = data;

    await query(
      `INSERT INTO notifications (user_id, type, title, content, link, related_user_id, related_comment_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, type, title, content, link, relatedUserId, relatedCommentId]
    );

    console.log(`通知已创建: 用户${userId} - ${title}`);
  } catch (error) {
    console.error('创建通知失败:', error);
  }
}

export default router;

