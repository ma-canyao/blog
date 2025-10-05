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

