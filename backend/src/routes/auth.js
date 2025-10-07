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
      'SELECT id, username, email, avatar, bio, role, is_super_admin, created_at FROM users WHERE id = ?',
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

// 忘记密码 - 请求重置
router.post('/forgot-password',
  [
    body('email').isEmail().withMessage('请输入有效的邮箱地址')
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

      const { email } = req.body;

      // 检查用户是否存在
      const users = await query(
        'SELECT id, username, email FROM users WHERE email = ?',
        [email]
      );

      // 如果邮箱不存在，返回错误
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: '该邮箱未注册'
        });
      }

      const user = users[0];

      // 生成重置token（有效期1小时）
      const resetToken = jwt.sign(
        { userId: user.id, email: user.email, purpose: 'password-reset' },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '1h' }
      );

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

      // 直接返回重置链接
      res.json({
        success: true,
        message: '密码重置链接已生成',
        data: {
          resetToken,
          resetUrl,
          note: '请使用此链接重置密码（有效期1小时）'
        }
      });
    } catch (error) {
      console.error('请求密码重置错误:', error);
      res.status(500).json({
        success: false,
        message: '请求失败，请稍后重试'
      });
    }
  }
);

// 重置密码
router.post('/reset-password',
  [
    body('token').notEmpty().withMessage('缺少重置令牌'),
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

      const { token, newPassword } = req.body;

      // 验证token
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        // 检查token用途
        if (decoded.purpose !== 'password-reset') {
          throw new Error('无效的令牌类型');
        }
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: '重置链接无效或已过期'
        });
      }

      // 加密新密码
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      // 更新密码
      await query(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, decoded.userId]
      );

      res.json({
        success: true,
        message: '密码重置成功，请使用新密码登录'
      });
    } catch (error) {
      console.error('重置密码错误:', error);
      res.status(500).json({
        success: false,
        message: '重置密码失败'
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

// 获取用户总数（管理员）
router.get('/users/count', authenticateToken, async (req, res) => {
  try {
    // 检查是否是管理员
    const [userInfo] = await query('SELECT role FROM users WHERE id = ?', [req.userId]);
    
    if (!userInfo || userInfo.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足，需要管理员权限'
      });
    }

    // 获取用户总数
    const [result] = await query('SELECT COUNT(*) as count FROM users');
    
    res.json({
      success: true,
      data: {
        count: result.count
      }
    });
  } catch (error) {
    console.error('获取用户数量失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户数量失败'
    });
  }
});

// 获取所有用户列表（管理员）
router.get('/users/all', authenticateToken, async (req, res) => {
  try {
    // 检查是否是管理员
    const [userInfo] = await query('SELECT role FROM users WHERE id = ?', [req.userId]);
    
    if (!userInfo || userInfo.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足，需要管理员权限'
      });
    }

    // 获取所有用户（排除密码）
    const users = await query(
      'SELECT id, username, email, avatar, role, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户列表失败'
    });
  }
});

// 检查是否是超级管理员
router.get('/check-super-admin', authenticateToken, async (req, res) => {
  try {
    const [userInfo] = await query(
      'SELECT role, is_super_admin FROM users WHERE id = ?',
      [req.userId]
    );
    
    if (!userInfo) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const isSuperAdmin = userInfo.role === 'admin' && (userInfo.is_super_admin === 1 || userInfo.is_super_admin === true);
    
    res.json({
      success: true,
      data: {
        isSuperAdmin,
        isAdmin: userInfo.role === 'admin'
      }
    });
  } catch (error) {
    console.error('检查超级管理员失败:', error);
    res.status(500).json({
      success: false,
      message: '检查权限失败'
    });
  }
});

// 添加管理员（仅超级管理员）
router.post('/add-admin', authenticateToken, async (req, res) => {
  try {
    // 检查是否是超级管理员
    const [userInfo] = await query(
      'SELECT role, is_super_admin FROM users WHERE id = ?',
      [req.userId]
    );
    
    if (!userInfo || userInfo.role !== 'admin' || !userInfo.is_super_admin) {
      return res.status(403).json({
        success: false,
        message: '权限不足，只有超级管理员可以添加管理员'
      });
    }

    const { username, email, password } = req.body;

    // 验证输入
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名、邮箱和密码不能为空'
      });
    }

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

    // 创建管理员用户（不是超级管理员）
    const result = await query(
      'INSERT INTO users (username, email, password, role, is_super_admin) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, 'admin', false]
    );

    res.json({
      success: true,
      message: '管理员添加成功',
      data: {
        id: result.insertId,
        username,
        email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('添加管理员失败:', error);
    res.status(500).json({
      success: false,
      message: '添加管理员失败'
    });
  }
});

// Google 登录
router.post('/google',
  [
    body('credential').notEmpty().withMessage('缺少 Google 凭证')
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

      const { credential } = req.body;

      // 验证 Google ID Token
      // 解码 JWT token（Google ID Token 是标准的 JWT）
      const base64Url = credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(Buffer.from(base64, 'base64').toString());

      // 验证 token 是否过期
      if (payload.exp * 1000 < Date.now()) {
        return res.status(401).json({
          success: false,
          message: 'Google 登录已过期，请重试'
        });
      }

      const { email, name, picture, sub: googleId } = payload;

      // 检查用户是否已存在
      let users = await query(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      let user;

      if (users.length === 0) {
        // 用户不存在，创建新用户
        const result = await query(
          'INSERT INTO users (username, email, password, avatar, google_id) VALUES (?, ?, ?, ?, ?)',
          [
            name,
            email,
            await bcrypt.hash(Math.random().toString(36), 10), // 随机密码
            picture,
            googleId
          ]
        );

        user = {
          id: result.insertId,
          username: name,
          email: email,
          avatar: picture,
          role: 'user',
          is_super_admin: false
        };
      } else {
        // 用户已存在，更新 Google ID 和头像（如果需要）
        user = users[0];
        
        if (!user.google_id) {
          await query(
            'UPDATE users SET google_id = ?, avatar = ? WHERE id = ?',
            [googleId, picture, user.id]
          );
        }
      }

      // 生成 JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: process.env.TOKEN_EXPIRES_IN || '7d' }
      );

      res.json({
        success: true,
        data: {
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar || picture,
            role: user.role || 'user',
            is_super_admin: user.is_super_admin || false
          }
        }
      });
    } catch (error) {
      console.error('Google 登录失败:', error);
      res.status(500).json({
        success: false,
        message: 'Google 登录失败，请重试'
      });
    }
  }
);

export default router;

