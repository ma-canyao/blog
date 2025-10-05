import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 注册
router.post('/register',
  [
    body('username').trim().isLength({ min: 3, max: 50 }).withMessage('用户名长度必须在 3-50 个字符之间'),
    body('email').isEmail().withMessage('请提供有效的邮箱地址'),
    body('password').isLength({ min: 6 }).withMessage('密码长度至少为 6 个字符')
  ],
  async (req, res) => {
    try {
      // 验证输入
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg
        });
      }

      const { username, email, password } = req.body;

      // 检查用户是否已存在
      const existingUsers = await query(
        'SELECT id FROM users WHERE email = ? OR username = ?',
        [email, username]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: '用户名或邮箱已被注册'
        });
      }

      // 加密密码
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // 创建用户
      const result = await query(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );

      const userId = result.insertId;

      // 生成 JWT
      const token = jwt.sign(
        { userId, username, email, role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.status(201).json({
        success: true,
        message: '注册成功',
        data: {
          token,
          user: {
            id: userId,
            username,
            email,
            avatar: null,
            bio: null,
            role: 'user'
          }
        }
      });
    } catch (error) {
      console.error('注册错误:', error);
      res.status(500).json({
        success: false,
        message: '注册失败，请稍后重试'
      });
    }
  }
);

// 登录
router.post('/login',
  [
    body('email').isEmail().withMessage('请提供有效的邮箱地址'),
    body('password').notEmpty().withMessage('密码不能为空')
  ],
  async (req, res) => {
    try {
      // 验证输入
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg
        });
      }

      const { email, password } = req.body;

      // 查找用户
      const users = await query(
        'SELECT id, username, email, password, avatar, bio, role FROM users WHERE email = ?',
        [email]
      );

      if (users.length === 0) {
        return res.status(400).json({
          success: false,
          message: '邮箱或密码错误'
        });
      }

      const user = users[0];

      // 验证密码
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: '邮箱或密码错误'
        });
      }

      // 生成 JWT
      const token = jwt.sign(
        { userId: user.id, username: user.username, email: user.email, role: user.role || 'user' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.json({
        success: true,
        message: '登录成功',
        data: {
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio,
            role: user.role || 'user'
          }
        }
      });
    } catch (error) {
      console.error('登录错误:', error);
      res.status(500).json({
        success: false,
        message: '登录失败，请稍后重试'
      });
    }
  }
);

// 获取当前用户信息
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const users = await query(
      'SELECT id, username, email, avatar, bio, created_at FROM users WHERE id = ?',
      [req.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: users[0]
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败'
    });
  }
});

// 更新用户信息
router.put('/profile', authenticateToken,
  [
    body('username').optional().trim().isLength({ min: 3, max: 50 }),
    body('bio').optional().trim()
  ],
  async (req, res) => {
    try {
      const { username, bio, avatar } = req.body;
      const updates = [];
      const values = [];

      if (username) {
        // 检查用户名是否已被使用
        const existingUsers = await query(
          'SELECT id FROM users WHERE username = ? AND id != ?',
          [username, req.userId]
        );
        if (existingUsers.length > 0) {
          return res.status(400).json({
            success: false,
            message: '用户名已被使用'
          });
        }
        updates.push('username = ?');
        values.push(username);
      }
      if (bio !== undefined) {
        updates.push('bio = ?');
        values.push(bio);
      }
      if (avatar) {
        updates.push('avatar = ?');
        values.push(avatar);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: '没有要更新的内容'
        });
      }

      values.push(req.userId);

      await query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // 返回更新后的用户信息
      const users = await query(
        'SELECT id, username, email, avatar, bio FROM users WHERE id = ?',
        [req.userId]
      );

      res.json({
        success: true,
        message: '个人信息更新成功',
        data: users[0]
      });
    } catch (error) {
      console.error('更新用户信息错误:', error);
      res.status(500).json({
        success: false,
        message: '更新失败'
      });
    }
  }
);

// 修改密码
router.put('/password', authenticateToken,
  [
    body('oldPassword').notEmpty().withMessage('请输入当前密码'),
    body('newPassword').isLength({ min: 6 }).withMessage('新密码长度至少为 6 个字符')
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

      const { oldPassword, newPassword } = req.body;

      // 获取当前用户密码
      const users = await query(
        'SELECT password FROM users WHERE id = ?',
        [req.userId]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }

      // 验证旧密码
      const isMatch = await bcrypt.compare(oldPassword, users[0].password);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: '当前密码错误'
        });
      }

      // 加密新密码
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      // 更新密码
      await query(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, req.userId]
      );

      res.json({
        success: true,
        message: '密码修改成功'
      });
    } catch (error) {
      console.error('修改密码错误:', error);
      res.status(500).json({
        success: false,
        message: '修改密码失败'
      });
    }
  }
);

// 上传头像
router.post('/upload-avatar', authenticateToken, async (req, res) => {
  try {
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({
        success: false,
        message: '请提供头像数据'
      });
    }

    // 更新头像
    await query(
      'UPDATE users SET avatar = ? WHERE id = ?',
      [avatar, req.userId]
    );

    res.json({
      success: true,
      message: '头像上传成功',
      data: { avatar }
    });
  } catch (error) {
    console.error('上传头像错误:', error);
    res.status(500).json({
      success: false,
      message: '上传头像失败'
    });
  }
});

export default router;

