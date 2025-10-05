// 管理员权限检查中间件
export const requireAdmin = (req, res, next) => {
  // 必须先通过 auth 中间件
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: '未登录'
    });
  }

  // 检查是否是管理员
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: '权限不足，需要管理员权限'
    });
  }

  next();
};

