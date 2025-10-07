# 🔐 忘记密码功能 - 完整说明

## ✨ 功能概述

用户可以通过邮箱重置密码，系统会发送包含重置链接的精美 HTML 邮件到用户邮箱。

---

## 🎯 工作流程

```
用户忘记密码
    ↓
点击"忘记密码？"
    ↓
输入注册邮箱
    ↓
系统生成重置Token（1小时有效）
    ↓
┌─────────────────────────────┐
│ 已配置邮件？                │
├─────────────────────────────┤
│ 是 → 发送邮件到用户邮箱    │
│ 否 → 返回重置链接供复制     │
└─────────────────────────────┘
    ↓
用户收到邮件/复制链接
    ↓
点击链接打开重置页面
    ↓
输入新密码
    ↓
密码重置成功
    ↓
自动跳转登录页面
    ↓
使用新密码登录 ✅
```

---

## 📁 文件结构

```
backend/
├── src/
│   ├── config/
│   │   └── email.js                 ← 邮件配置和发送逻辑
│   ├── routes/
│   │   └── auth.js                  ← 包含忘记密码API
│   └── server.js                    ← 服务器启动时测试邮件配置
├── .env                             ← 邮件配置（需创建）
├── EMAIL_CONFIG.md                  ← 详细配置说明
├── QUICK_SETUP_GMAIL.md            ← 5分钟快速配置指南
└── PASSWORD_RESET_FEATURE.md       ← 本文档

frontend/
├── src/
│   ├── components/
│   │   ├── ForgotPasswordDialog.tsx ← 忘记密码对话框
│   │   └── ui/
│   │       └── auth-fuse.tsx        ← 登录表单（含忘记密码链接）
│   ├── pages/
│   │   ├── Login.tsx                ← 登录页面
│   │   └── ResetPassword.tsx        ← 重置密码页面
│   └── services/
│       └── api.js                   ← API调用方法
```

---

## 🔧 后端 API

### 1. 请求密码重置

**端点**: `POST /api/auth/forgot-password`

**请求体**:
```json
{
  "email": "user@example.com"
}
```

**响应（已配置邮件）**:
```json
{
  "success": true,
  "message": "密码重置链接已发送到您的邮箱，请查收"
}
```

**响应（未配置邮件）**:
```json
{
  "success": true,
  "message": "密码重置链接已生成（未配置邮件服务）",
  "data": {
    "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "resetUrl": "http://localhost:3000/reset-password?token=...",
    "note": "请使用此链接重置密码（有效期1小时）"
  }
}
```

---

### 2. 重置密码

**端点**: `POST /api/auth/reset-password`

**请求体**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "newpassword123"
}
```

**响应**:
```json
{
  "success": true,
  "message": "密码重置成功，请使用新密码登录"
}
```

---

## 🎨 前端组件

### 1. ForgotPasswordDialog

**功能**:
- 输入邮箱
- 发送重置请求
- 显示成功/错误消息
- 如果未配置邮件，显示重置链接供复制

**使用**:
```tsx
import ForgotPasswordDialog from '@/components/ForgotPasswordDialog';

<ForgotPasswordDialog 
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
/>
```

---

### 2. ResetPassword 页面

**路由**: `/reset-password?token=xxx`

**功能**:
- 验证 token 有效性
- 输入新密码
- 确认密码
- 提交重置
- 成功后跳转登录

---

## 📧 邮件模板

### 特点
- ✨ 精美的 HTML 设计
- 🎨 渐变色按钮（蓝紫渐变）
- 📱 响应式布局
- 🔒 安全提示和警告
- ⏰ 明确的有效期说明

### 内容结构
```
┌──────────────────────────────┐
│      🔐 密码重置             │
│     您好，用户名！           │
├──────────────────────────────┤
│ 我们收到了您的密码重置请求。 │
│                              │
│   [ 重置密码 ] ← 按钮        │
│                              │
│ 或复制以下链接：             │
│ http://localhost:3000/...    │
│                              │
│ ⚠️ 重要提示：               │
│ • 链接仅在1小时内有效        │
│ • 如非本人操作请忽略         │
│ • 请勿将链接分享给他人       │
├──────────────────────────────┤
│ 此邮件由系统自动发送         │
│ © 2025 个人博客              │
└──────────────────────────────┘
```

---

## 🔒 安全机制

### 1. Token 安全
- **JWT Token**: 使用 JWT 加密
- **有效期**: 1小时自动过期
- **用途标识**: `purpose: 'password-reset'` 防止其他用途的 token
- **签名验证**: 防止篡改

### 2. 密码安全
- **加密存储**: bcrypt 加密，salt rounds = 10
- **最小长度**: 6个字符
- **二次确认**: 前端要求输入两次密码

### 3. 防止枚举攻击
- 无论邮箱是否存在，都返回相同的成功消息
- 不透露用户是否存在

### 4. 防止滥用
- 可添加频率限制（建议）
- 记录重置日志

---

## ⚙️ 配置选项

### 环境变量 (.env)

```env
# Gmail 配置
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password

# 应用信息
APP_NAME=个人博客
FRONTEND_URL=http://localhost:3000

# JWT 配置
JWT_SECRET=your-secret-key
```

### 可自定义项

1. **邮件模板** (`backend/src/config/email.js`)
   - HTML 样式
   - 文案内容
   - Logo 和品牌

2. **Token 有效期** (`backend/src/routes/auth.js`)
   ```javascript
   expiresIn: '1h'  // 可改为 '30m', '2h' 等
   ```

3. **密码要求** (`backend/src/routes/auth.js`)
   ```javascript
   .isLength({ min: 6 })  // 可调整最小长度
   ```

---

## 🧪 测试步骤

### 场景 1: 未配置邮件服务

1. 不配置 `.env` 中的 `EMAIL_USER` 和 `EMAIL_PASSWORD`
2. 访问 `/login`，点击"忘记密码？"
3. 输入邮箱，点击"发送重置链接"
4. ✅ 应该显示重置链接供复制
5. 复制链接，在新标签页打开
6. 输入新密码，提交
7. ✅ 应该显示"密码重置成功"并跳转登录

### 场景 2: 已配置邮件服务

1. 配置 `.env` 中的 Gmail 信息
2. 重启后端服务器
3. 确认看到 "✅ 邮件服务器配置正确"
4. 访问 `/login`，点击"忘记密码？"
5. 输入注册邮箱，点击"发送重置链接"
6. ✅ 应该显示"邮件已发送"
7. 检查邮箱（包括垃圾邮件）
8. ✅ 应该收到精美的重置邮件
9. 点击邮件中的按钮或链接
10. 输入新密码，提交
11. ✅ 应该显示"密码重置成功"并跳转登录

### 场景 3: Token 过期

1. 生成重置链接
2. 等待超过1小时
3. 访问重置链接
4. ✅ 应该显示"重置链接无效或已过期"

### 场景 4: 错误邮箱

1. 输入未注册的邮箱
2. ✅ 仍显示"如果该邮箱已注册，您将收到密码重置链接"
3. 不会泄露用户是否存在

---

## 🚀 部署到生产环境

### 1. 更新前端URL

```env
FRONTEND_URL=https://your-domain.com
```

### 2. 配置邮件服务

建议使用专门的邮件服务：
- SendGrid
- Mailgun  
- AWS SES
- 或继续使用 Gmail

### 3. 添加频率限制

```javascript
// 使用 express-rate-limit
import rateLimit from 'express-rate-limit';

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 3, // 最多3次请求
  message: '请求过于频繁，请稍后再试'
});

router.post('/forgot-password', resetPasswordLimiter, ...);
```

### 4. 启用 HTTPS

确保重置链接使用 HTTPS

### 5. 日志记录

记录所有密码重置请求：
```javascript
console.log(`密码重置请求: ${email} at ${new Date()}`);
```

---

## ❓ 常见问题

### Q1: 用户收不到邮件怎么办？

**检查清单**:
1. 邮箱地址是否正确
2. 检查垃圾邮件文件夹
3. Gmail 应用专用密码是否正确
4. 后端控制台是否有错误
5. 邮箱服务商是否阻止

### Q2: 如何自定义邮件样式？

编辑 `backend/src/config/email.js` 中的 HTML 模板

### Q3: 如何修改 Token 有效期？

在 `backend/src/routes/auth.js` 中修改：
```javascript
expiresIn: '2h'  // 改为2小时
```

### Q4: 如何添加短信验证？

可以集成阿里云短信、腾讯云短信等服务，类似邮件发送逻辑

---

## 📊 功能统计

| 组件 | 文件数 | 代码行数 |
|------|--------|----------|
| 后端 API | 2 | ~200 |
| 邮件服务 | 1 | ~100 |
| 前端组件 | 4 | ~400 |
| 配置文件 | 3 | ~600 |
| **总计** | **10** | **~1300** |

---

## 🎉 完成清单

- [x] 后端 API（忘记密码 + 重置密码）
- [x] Gmail 邮件集成
- [x] 精美的 HTML 邮件模板
- [x] 前端忘记密码对话框
- [x] 重置密码页面
- [x] Token 安全验证
- [x] 错误处理
- [x] 邮件配置测试
- [x] 完整文档
- [x] 配置指南

---

## 📞 技术支持

遇到问题？查看：
1. `QUICK_SETUP_GMAIL.md` - 快速配置指南
2. `EMAIL_CONFIG.md` - 详细配置说明
3. 后端控制台输出
4. 浏览器控制台错误

---

**享受您的密码重置功能！** 🔐✨

