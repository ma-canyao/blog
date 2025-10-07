# 🔐 Google 登录功能配置指南

## ✨ 功能概述

用户可以使用 Google 账号一键登录，无需注册。系统会自动创建账户或使用已有账户登录。

---

## 📋 配置步骤

### 步骤 1：在 Google Cloud Console 创建项目

1. **访问 Google Cloud Console**  
   https://console.cloud.google.com/

2. **创建新项目**
   - 点击页面顶部的项目下拉菜单
   - 点击"新建项目"
   - 输入项目名称（例如：个人博客）
   - 点击"创建"

3. **启用 Google Sign-In API**
   - 在左侧菜单中选择"API和服务" → "启用的API和服务"
   - 点击"+ 启用API和服务"
   - 搜索"Google+ API"或"Google Identity"
   - 点击"启用"

4. **创建 OAuth 2.0 客户端 ID**
   - 在左侧菜单中选择"凭据"
   - 点击"+ 创建凭据" → "OAuth客户端ID"
   - 如果提示配置同意屏幕，点击"配置同意屏幕"：
     - 用户类型：选择"外部"
     - 填写应用名称：个人博客
     - 用户支持电子邮件：填写您的邮箱
     - 开发者联系信息：填写您的邮箱
     - 点击"保存并继续"
     - 作用域：点击"保存并继续"（使用默认）
     - 测试用户：可添加测试邮箱，点击"保存并继续"
     - 点击"返回到信息中心"
   
   - 返回"凭据"页面，再次点击"+ 创建凭据" → "OAuth客户端ID"
   - 应用类型：选择"Web 应用"
   - 名称：填写"博客Web客户端"
   - **已获授权的 JavaScript 来源**：
     ```
     http://localhost:3000
     http://localhost:5173
     ```
   - **已获授权的重定向 URI**（可选，不填也可以）：
     ```
     http://localhost:3000/login
     ```
   - 点击"创建"

5. **复制客户端 ID**
   - 创建成功后会弹出对话框显示：
     - **客户端 ID**：类似 `123456789-abcdefg.apps.googleusercontent.com`
     - **客户端密钥**：不需要（前端方案不使用）
   - **复制客户端 ID**（重要！）

---

### 步骤 2：配置后端环境变量

1. **打开** `backend/.env` 文件

2. **确认**文件中已包含：
   ```env
   GOOGLE_CLIENT_ID=你的Google客户端ID
   ```

3. **替换**为您刚才复制的客户端 ID：
   ```env
   GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
   ```

4. **保存**文件

---

### 步骤 3：配置前端环境变量

1. **在项目根目录**创建 `.env` 文件（如果不存在）

2. **添加以下内容**：
   ```env
   VITE_GOOGLE_CLIENT_ID=你的Google客户端ID
   ```

3. **替换**为您的客户端 ID：
   ```env
   VITE_GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
   ```

4. **保存**文件

⚠️ **注意**：前端必须使用 `VITE_` 前缀，否则环境变量不会被加载！

---

### 步骤 4：重启服务

1. **重启后端服务器**
   ```bash
   cd backend
   # 停止当前服务器（Ctrl + C）
   node src/server.js
   ```

2. **重启前端开发服务器**
   ```bash
   # 停止当前服务器（Ctrl + C）
   npm run dev
   ```

---

## 🎯 测试 Google 登录

1. **访问登录页面**  
   http://localhost:3000/login

2. **点击"使用 Google 继续"按钮**

3. **应该弹出 Google 登录弹窗**
   - 选择您的 Google 账号
   - 授权应用访问您的基本信息

4. **登录成功**
   - 自动跳转到博客页面
   - 如果是第一次登录，系统会自动创建账户

---

## 🔧 工作原理

### 登录流程

```
用户点击 Google 登录
    ↓
弹出 Google 登录窗口
    ↓
用户选择 Google 账号
    ↓
Google 返回 ID Token
    ↓
前端发送 Token 到后端
    ↓
后端验证 Token
    ↓
检查用户是否存在
    ├─ 存在 → 更新 Google ID
    └─ 不存在 → 创建新用户
    ↓
返回 JWT Token
    ↓
前端保存 Token
    ↓
跳转到博客页面 ✅
```

### 数据存储

新增字段：`users.google_id`
- 存储 Google 用户的唯一 ID
- 用于关联 Google 账号和本地账号

### 安全性

- ✅ 使用 Google One Tap（官方推荐）
- ✅ Token 在后端验证
- ✅ 不存储 Google 密码
- ✅ 自动更新用户头像

---

## ❓ 常见问题

### Q1: 点击按钮没有反应？

**检查清单**：
1. ✅ 是否已配置 `VITE_GOOGLE_CLIENT_ID`
2. ✅ 前端是否已重启
3. ✅ 浏览器控制台是否有错误
4. ✅ 网络是否能访问 Google

### Q2: 提示"redirect_uri_mismatch"错误？

**解决方法**：
1. 检查 Google Cloud Console 中的授权来源
2. 确保添加了 `http://localhost:3000`
3. 如果使用其他端口，也要添加

### Q3: 提示"未授权的 JavaScript 来源"？

**解决方法**：
1. 在 Google Cloud Console 中添加：
   ```
   http://localhost:3000
   http://localhost:5173
   ```
2. 保存后等待几分钟生效

### Q4: 第一次测试提示"需要验证"？

**解决方法**：
1. 在 Google Cloud Console 的"OAuth同意屏幕"中
2. 添加您的测试邮箱到"测试用户"列表
3. 或者发布应用（需要Google审核）

---

## 📊 功能特性

- ✅ **一键登录** - 无需注册，使用 Google 账号即可
- ✅ **自动创建账户** - 首次登录自动创建本地账户
- ✅ **自动更新头像** - 使用 Google 头像
- ✅ **安全可靠** - Google 官方认证
- ✅ **无需额外依赖** - 使用 Google One Tap SDK

---

## 🎨 用户体验

### 现有用户
- 使用 Google 邮箱登录 → 自动关联已有账户
- 保留原有数据和权限
- 更新 Google ID 和头像

### 新用户
- 使用 Google 账号登录 → 自动创建新账户
- 用户名：Google 账号名称
- 邮箱：Google 邮箱
- 头像：Google 头像
- 密码：随机生成（用户可后续修改）

---

## 🚀 生产环境部署

### 1. 更新授权来源

在 Google Cloud Console 中添加生产环境域名：
```
https://your-domain.com
```

### 2. 更新环境变量

```env
# 后端 .env
GOOGLE_CLIENT_ID=你的Google客户端ID
FRONTEND_URL=https://your-domain.com

# 前端 .env
VITE_GOOGLE_CLIENT_ID=你的Google客户端ID
```

### 3. 发布应用

在 Google Cloud Console 的"OAuth同意屏幕"中：
- 点击"发布应用"
- 提交审核（可选，未审核的应用也能使用）

---

## 📞 需要帮助？

如果遇到问题：
1. 检查浏览器控制台错误
2. 检查后端控制台日志
3. 确认环境变量配置正确
4. 确认 Google Cloud Console 配置正确

---

**享受 Google 一键登录功能！** 🎉

