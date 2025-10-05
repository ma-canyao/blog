# 📦 完整安装指南

## 🎯 第一步：安装 MySQL 数据库

### Windows 用户安装步骤

1. **下载 MySQL**
   - 访问：https://dev.mysql.com/downloads/installer/
   - 下载 "mysql-installer-community-8.0.xx.x.msi" (约 300MB)

2. **运行安装程序**
   - 双击下载的安装文件
   - 选择 "Developer Default" 安装类型
   - 点击 "Next" 继续

3. **配置 MySQL Server**
   - **端口号**：保持默认 3306
   - **Root 密码**：设置一个密码（例如：123456）**记住这个密码！**
   - **Windows Service**：勾选 "Configure MySQL Server as a Windows Service"
   - 点击 "Next" 并完成安装

4. **验证安装**
   - 打开命令提示符（CMD）
   - 输入：`mysql --version`
   - 如果显示版本号，说明安装成功

5. **测试连接**
   ```bash
   mysql -u root -p
   # 输入你设置的密码
   # 如果能进入 MySQL 命令行，说明安装成功
   ```

---

## 🛠️ 第二步：安装数据库管理工具（推荐）

### 方案 A：HeidiSQL（推荐，免费）
1. 下载：https://www.heidisql.com/download.php
2. 安装后打开
3. 新建会话：
   - 主机名：localhost
   - 用户：root
   - 密码：你的 MySQL 密码
   - 端口：3306
4. 点击"打开"连接

### 方案 B：Navicat Premium（强大，试用版）
1. 下载：https://www.navicat.com.cn/download/navicat-premium
2. 安装后打开
3. 连接 -> MySQL
4. 填写连接信息并测试连接

### 方案 C：MySQL Workbench（官方，免费）
- MySQL 安装时已自带

---

## 🚀 第三步：配置后端项目

### 1. 安装 Node.js 依赖

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install
```

### 2. 配置环境变量

打开 `backend/.env` 文件，修改以下配置：

```env
# 数据库密码（改为你的 MySQL root 密码）
DB_PASSWORD=你的MySQL密码

# 其他配置默认即可
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_NAME=graduation_blog
```

**重要提示：**
- 如果你的 MySQL root 密码是 `123456`，则 `DB_PASSWORD=123456`
- 如果没有设置密码，则 `DB_PASSWORD=` （留空）

### 3. 初始化数据库

```bash
# 在 backend 目录下运行
npm run init-db
```

**成功提示：**
```
✅ 已连接到 MySQL 服务器
✅ 数据库初始化成功！
📝 数据库名称: graduation_blog
📊 已创建以下表:
   - users (用户表)
   - blog_posts (博客文章表)
   - favorites (收藏表)
   - comments (评论表)
   - tags (标签表)
   - post_tags (文章标签关联表)

🚀 现在可以运行 npm run dev 启动服务器
```

### 4. 启动后端服务器

```bash
# 开发模式（推荐，自动重启）
npm run dev

# 或者生产模式
npm start
```

**成功提示：**
```
✅ 数据库连接成功
🚀 服务器运行在端口 5000
📝 环境: development
🌐 健康检查: http://localhost:5000/health
📚 API 地址: http://localhost:5000/api
```

---

## 🎨 第四步：启动前端项目

```bash
# 在项目根目录（不是 backend 目录）
cd ..

# 启动前端开发服务器
npm run dev
```

**成功提示：**
```
  VITE v4.4.5  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## ✅ 第五步：测试系统

### 1. 测试后端 API

打开浏览器访问：
- 健康检查：http://localhost:5000/health
- 应该看到：`{"status":"ok","message":"服务器运行正常"}`

### 2. 测试前端

打开浏览器访问：
- 主页：http://localhost:5173/
- 博客页面：http://localhost:5173/blog

### 3. 测试用户注册

使用 Postman 或 curl：

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"123456\"}"
```

---

## 🐛 常见问题解决

### 问题 1：数据库连接失败

**错误信息：**
```
❌ MySQL 数据库连接失败: Access denied for user 'root'@'localhost'
```

**解决方法：**
1. 检查 `backend/.env` 中的 `DB_PASSWORD` 是否正确
2. 尝试在命令行登录：`mysql -u root -p`
3. 如果密码忘记，需要重置 MySQL root 密码

### 问题 2：端口被占用

**错误信息：**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**解决方法：**
1. 修改 `backend/.env` 中的 `PORT=5001`
2. 或者关闭占用 5000 端口的程序

### 问题 3：MySQL 服务未启动

**错误信息：**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**解决方法：**
```bash
# Windows：打开服务管理器
services.msc

# 找到 MySQL80，右键 -> 启动

# 或者使用命令行：
net start MySQL80
```

### 问题 4：npm install 失败

**解决方法：**
```bash
# 清除缓存
npm cache clean --force

# 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 重新安装
npm install
```

---

## 📝 数据库手动创建（备选方案）

如果自动初始化失败，可以手动执行 SQL：

1. 打开 MySQL 命令行或管理工具
2. 复制 `backend/src/scripts/initDatabase.js` 中的 SQL 语句
3. 手动执行

---

## 🎓 开发建议

### 1. 同时运行前后端

**终端 1（后端）：**
```bash
cd backend
npm run dev
```

**终端 2（前端）：**
```bash
# 项目根目录
npm run dev
```

### 2. 查看数据库

使用 HeidiSQL 或 Navicat：
- 连接到 localhost
- 选择 `graduation_blog` 数据库
- 可以查看和编辑表数据

### 3. API 测试工具

推荐使用：
- **Postman**（https://www.postman.com/downloads/）
- **Thunder Client**（VS Code 插件）
- **curl**（命令行工具）

---

## 🌐 部署到服务器

### 阿里云/腾讯云 ECS 部署步骤

1. **购买服务器**
   - 学生认证后购买学生机（¥85/年）
   - 配置：1核2G，足够运行

2. **连接服务器**
   ```bash
   ssh root@你的服务器IP
   ```

3. **安装环境**
   ```bash
   # 安装 Node.js
   curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
   yum install -y nodejs
   
   # 安装 MySQL
   yum install -y mysql-server
   systemctl start mysqld
   systemctl enable mysqld
   ```

4. **上传代码**
   ```bash
   # 方式1：使用 git
   git clone 你的仓库地址
   
   # 方式2：使用 scp
   scp -r graduation_project root@服务器IP:/root/
   ```

5. **配置并启动**
   ```bash
   cd graduation_project/backend
   npm install --production
   npm run init-db
   
   # 使用 PM2 守护进程
   npm install -g pm2
   pm2 start src/server.js --name blog-api
   pm2 startup
   pm2 save
   ```

6. **配置防火墙**
   ```bash
   # 开放端口
   firewall-cmd --permanent --add-port=5000/tcp
   firewall-cmd --reload
   ```

---

## 📞 获取帮助

如果遇到问题：
1. 查看终端错误信息
2. 检查 MySQL 是否正常运行
3. 确认端口未被占用
4. 查看 `backend/.env` 配置是否正确

**祝你项目顺利！🎉**

