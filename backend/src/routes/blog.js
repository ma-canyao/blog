import express from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// 获取所有文章（分页）
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const category = req.query.category;

    // 简化查询，不使用子查询参数
    let sql = `
      SELECT 
        bp.*,
        u.username as author_name,
        u.avatar as author_avatar
      FROM blog_posts bp
      LEFT JOIN users u ON bp.user_id = u.id
    `;
    
    const params = [];

    if (category) {
      sql += ' WHERE bp.category = ?';
      params.push(category);
    }

    sql += ' ORDER BY bp.created_at DESC LIMIT ' + limit + ' OFFSET ' + offset;

    const posts = await query(sql, params);

    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM blog_posts';
    let countParams = [];
    if (category) {
      countSql += ' WHERE category = ?';
      countParams.push(category);
    }
    const [{ total }] = await query(countSql, countParams);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取文章列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取文章列表失败'
    });
  }
});

// 获取单篇文章（支持通过ID或标题查询）
router.get('/:idOrTitle', optionalAuth, async (req, res) => {
  try {
    const { idOrTitle } = req.params;
    
    // 判断是ID还是标题
    const isNumeric = /^\d+$/.test(idOrTitle);
    
    let sql, params;
    
    if (isNumeric) {
      // 通过ID查询
      sql = `
        SELECT 
          bp.*,
          u.username as author_name,
          u.avatar as author_avatar,
          u.bio as author_bio
        FROM blog_posts bp
        LEFT JOIN users u ON bp.user_id = u.id
        WHERE bp.id = ?
      `;
      params = [idOrTitle];
    } else {
      // 通过标题查询（URL解码）
      const decodedTitle = decodeURIComponent(idOrTitle);
      sql = `
        SELECT 
          bp.*,
          u.username as author_name,
          u.avatar as author_avatar,
          u.bio as author_bio
        FROM blog_posts bp
        LEFT JOIN users u ON bp.user_id = u.id
        WHERE bp.title = ?
      `;
      params = [decodedTitle];
    }

    const posts = await query(sql, params);

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    const post = posts[0];

    // 增加浏览量
    await query('UPDATE blog_posts SET views = views + 1 WHERE id = ?', [post.id]);

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('获取文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取文章失败'
    });
  }
});

// 创建文章（仅管理员）
router.post('/', authenticateToken, requireAdmin,
  [
    body('title').trim().notEmpty().withMessage('标题不能为空'),
    body('content').trim().notEmpty().withMessage('内容不能为空'),
    body('category').optional().trim(),
    body('excerpt').optional().trim(),
    body('image').optional().trim(),
    body('read_time').optional().trim()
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

      const { title, content, excerpt, category, image, read_time } = req.body;

      const result = await query(
        `INSERT INTO blog_posts 
         (user_id, title, content, excerpt, category, image, read_time) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.userId, title, content, excerpt || '', category || '技术', image || '', read_time || '5 分钟']
      );

      res.status(201).json({
        success: true,
        message: '文章创建成功',
        data: {
          id: result.insertId
        }
      });
    } catch (error) {
      console.error('创建文章错误:', error);
      res.status(500).json({
        success: false,
        message: '创建文章失败'
      });
    }
  }
);

// 更新文章（需要登录且是作者）
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, category, image, read_time } = req.body;

    // 检查文章是否存在且是否为作者
    const posts = await query(
      'SELECT user_id FROM blog_posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    if (posts[0].user_id !== req.userId) {
      return res.status(403).json({
        success: false,
        message: '您没有权限编辑此文章'
      });
    }

    const updates = [];
    const values = [];

    if (title) {
      updates.push('title = ?');
      values.push(title);
    }
    if (content) {
      updates.push('content = ?');
      values.push(content);
    }
    if (excerpt !== undefined) {
      updates.push('excerpt = ?');
      values.push(excerpt);
    }
    if (category) {
      updates.push('category = ?');
      values.push(category);
    }
    if (image !== undefined) {
      updates.push('image = ?');
      values.push(image);
    }
    if (read_time) {
      updates.push('read_time = ?');
      values.push(read_time);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的内容'
      });
    }

    values.push(id);

    await query(
      `UPDATE blog_posts SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: '文章更新成功'
    });
  } catch (error) {
    console.error('更新文章错误:', error);
    res.status(500).json({
      success: false,
      message: '更新文章失败'
    });
  }
});

// 删除文章（需要登录且是作者或管理员）
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // 检查文章是否存在
    const posts = await query(
      'SELECT user_id FROM blog_posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    // 检查权限：必须是作者或管理员
    if (posts[0].user_id !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '您没有权限删除此文章'
      });
    }

    await query('DELETE FROM blog_posts WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '文章删除成功'
    });
  } catch (error) {
    console.error('删除文章错误:', error);
    res.status(500).json({
      success: false,
      message: '删除文章失败'
    });
  }
});

// 获取分类列表
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await query(
      `SELECT category, COUNT(*) as count 
       FROM blog_posts 
       GROUP BY category 
       ORDER BY count DESC`
    );

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('获取分类列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取分类列表失败'
    });
  }
});

export default router;

