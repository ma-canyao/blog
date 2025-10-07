import jwt from 'jsonwebtoken';

// 认证中间件
export const authenticateToken = (req, res, next) => {
  try {
    // 从 header 获取 token
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供认证令牌，请先登录'
      });
    }

    // 验证 token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          success: false,
          message: '令牌无效或已过期，请重新登录'
        });
      }

      // 将用户信息添加到请求对象
      req.userId = decoded.userId;
      req.user = decoded;
      next();
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: '认证过程发生错误'
    });
  }
};

// 可选认证中间件（用于某些不强制登录的接口）
export const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (!err) {
          req.userId = decoded.userId;
          req.user = decoded;
        }
      });
    }
    next();
  } catch (error) {
    next();
  }
};

// 管理员权限验证中间件
export const isAdmin = async (req, res, next) => {
  try {
    // 需要先通过 authenticateToken 中间件
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: '请先登录'
      });
    }

    // 从数据库获取用户信息
    const pool = (await import('../config/database.js')).default;
    const [users] = await pool.execute(
      'SELECT role FROM users WHERE id = ?',
      [req.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    if (users[0].role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足，需要管理员权限'
      });
    }

    next();
  } catch (error) {
    console.error('管理员权限验证错误:', error);
    return res.status(500).json({
      success: false,
      message: '权限验证失败'
    });
  }
};

