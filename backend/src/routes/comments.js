import express from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';
import { createNotification } from './notifications.js';

const router = express.Router();

// 获取文章的评论列表（包含回复）
router.get('/:postId', async (req, res) => {
  try {
    const { postId } = req.params;

    // 获取所有评论（不分页，因为需要构建树形结构）
    const sql = `
      SELECT 
        c.*,
        u.username,
        u.avatar,
        u.role
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `;

    const allComments = await query(sql, [postId]);

    // 构建树形结构
    const commentsMap = new Map();
    const rootComments = [];

    // 第一遍：创建所有评论的映射，并添加 replies 数组
    allComments.forEach(comment => {
      comment.replies = [];
      commentsMap.set(comment.id, comment);
    });

    // 第二遍：构建父子关系
    allComments.forEach(comment => {
      if (comment.parent_id === null) {
        // 顶级评论
        rootComments.push(comment);
      } else {
        // 回复评论
        const parent = commentsMap.get(comment.parent_id);
        if (parent) {
          parent.replies.push(comment);
        }
      }
    });

    // 获取总数
    const [{ total }] = await query(
      'SELECT COUNT(*) as total FROM comments WHERE post_id = ?',
      [postId]
    );

    res.json({
      success: true,
      data: {
        comments: rootComments,
        total
      }
    });
  } catch (error) {
    console.error('获取评论列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取评论列表失败'
    });
  }
});

// 发表评论或回复（需要登录）
router.post('/:postId', authenticateToken,
  [
    body('content').trim().notEmpty().withMessage('评论内容不能为空'),
    body('parentId').optional({ nullable: true, checkFalsy: true }).isInt().withMessage('父评论ID必须是整数')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg
        });
      }

      const { postId } = req.params;
      let { content, parentId } = req.body;
      
      // 确保 parentId 是整数或 null
      parentId = parentId ? parseInt(parentId, 10) : null;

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

      // 如果是回复，检查父评论是否存在
      if (parentId) {
        const parentComments = await query(
          'SELECT id FROM comments WHERE id = ? AND post_id = ?',
          [parentId, postId]
        );

        if (parentComments.length === 0) {
          return res.status(404).json({
            success: false,
            message: '父评论不存在'
          });
        }
      }

      // 创建评论
      const result = await query(
        'INSERT INTO comments (user_id, post_id, content, parent_id) VALUES (?, ?, ?, ?)',
        [req.userId, postId, content, parentId || null]
      );

      // 如果是回复，创建通知
      if (parentId) {
        try {
          // 获取父评论信息
          const [parentComment] = await query(
            `SELECT c.user_id, c.content, bp.title, bp.id as post_id
             FROM comments c
             LEFT JOIN blog_posts bp ON c.post_id = bp.id
             WHERE c.id = ?`,
            [parentId]
          );

          // 只有当回复的不是自己的评论时才创建通知
          if (parentComment && parentComment.user_id !== req.userId) {
            const [currentUser] = await query(
              'SELECT username FROM users WHERE id = ?',
              [req.userId]
            );

            await createNotification({
              userId: parentComment.user_id,
              type: 'comment_reply',
              title: '收到新回复',
              content: `${currentUser.username} 回复了你的评论：${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`,
              link: `/blog/${encodeURIComponent(parentComment.title)}#comment-${result.insertId}`,
              relatedUserId: req.userId,
              relatedCommentId: result.insertId
            });
          }
        } catch (notifError) {
          console.error('创建通知失败:', notifError);
          // 不影响评论创建，继续执行
        }
      }

      res.status(201).json({
        success: true,
        message: parentId ? '回复发表成功' : '评论发表成功',
        data: {
          id: result.insertId
        }
      });
    } catch (error) {
      console.error('发表评论错误:', error);
      res.status(500).json({
        success: false,
        message: '发表评论失败'
      });
    }
  }
);

// 删除评论（需要登录且是评论作者或管理员）
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // 获取当前用户信息和评论信息
    const [userResult] = await query(
      'SELECT role FROM users WHERE id = ?',
      [req.userId]
    );

    const comments = await query(
      'SELECT user_id FROM comments WHERE id = ?',
      [id]
    );

    if (comments.length === 0) {
      return res.status(404).json({
        success: false,
        message: '评论不存在'
      });
    }

    // 检查权限：管理员或评论作者
    const isAdmin = userResult && userResult.role === 'admin';
    const isAuthor = comments[0].user_id === req.userId;

    if (!isAdmin && !isAuthor) {
      return res.status(403).json({
        success: false,
        message: '您没有权限删除此评论'
      });
    }

    // 删除评论（由于外键 ON DELETE CASCADE，子评论也会被删除）
    await query('DELETE FROM comments WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '评论删除成功'
    });
  } catch (error) {
    console.error('删除评论错误:', error);
    res.status(500).json({
      success: false,
      message: '删除评论失败'
    });
  }
});

export default router;

