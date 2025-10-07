# Gmail 邮件配置说明

## 📧 配置步骤

### 1. 获取 Gmail 应用专用密码

由于 Gmail 启用了两步验证，您需要生成一个应用专用密码：

1. 访问 Google 账户设置：https://myaccount.google.com/
2. 点击"安全性" → "两步验证"
3. 确保已启用两步验证
4. 返回"安全性"页面，找到"应用专用密码"
5. 点击"应用专用密码"
6. 选择"邮件"和"Windows 电脑"（或其他设备）
7. 点击"生成"
8. 复制生成的 16 位密码（格式：xxxx xxxx xxxx xxxx）

### 2. 在项目根目录创建 `.env` 文件

在 `backend/` 目录下创建 `.env` 文件，添加以下内容：

```env
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=personal_blog

# JWT密钥
JWT_SECRET=your-secret-key

# 服务器端口
PORT=5000

# 应用名称
APP_NAME=个人博客

# Gmail 邮件配置
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password

# 前端地址
FRONTEND_URL=http://localhost:3000
```

### 3. 替换配置信息

- 将 `your-email@gmail.com` 替换为您的 Gmail 邮箱地址
- 将 `your-app-specific-password` 替换为步骤1中生成的应用专用密码（16位密码，去掉空格）

### 4. 安装依赖

```bash
npm install nodemailer
```

### 5. 重启后端服务器

```bash
node src/server.js
```

## ✅ 测试邮件配置

启动服务器后，会自动测试邮件配置。如果配置正确，控制台会显示：
```
✅ 邮件服务器配置正确
```

如果配置错误，会显示错误信息。

## 🔒 安全提示

1. **永远不要**将 `.env` 文件提交到 Git
2. `.env` 文件已经添加到 `.gitignore` 中
3. 应用专用密码应妥善保管
4. 如果密码泄露，请立即到 Google 账户删除该密码并重新生成

## 📝 示例

假设您的 Gmail 是 `example@gmail.com`，生成的应用专用密码是 `abcd efgh ijkl mnop`，那么配置如下：

```env
EMAIL_USER=example@gmail.com
EMAIL_PASSWORD=abcdefghijklmnop
```

注意：密码中的空格需要去掉！

## 🚀 使用效果

配置完成后：
1. 用户点击"忘记密码"
2. 输入邮箱地址
3. 系统发送精美的 HTML 邮件到用户邮箱
4. 用户点击邮件中的重置链接
5. 输入新密码完成重置

## ❓ 常见问题

### Q: 提示"Invalid login"或"Invalid credentials"
A: 请检查：
- 是否使用了应用专用密码（不是普通密码）
- 是否启用了两步验证
- 密码是否正确复制（去掉空格）

### Q: 提示"Connection refused"
A: 请检查：
- 网络连接是否正常
- 是否能访问 Gmail
- 防火墙是否阻止了连接

### Q: 如何测试邮件功能？
A: 启动服务器后，在登录页面点击"忘记密码"，输入您的邮箱测试即可。

## 📧 邮件模板预览

发送的邮件包含：
- 精美的 HTML 设计
- 渐变色按钮
- 安全提示
- 链接有效期说明（1小时）
- 响应式布局

## 🌐 生产环境部署

如果部署到生产环境，需要修改 `FRONTEND_URL`：

```env
FRONTEND_URL=https://your-domain.com
```

这样重置链接会指向正确的域名。

