# 毕业项目后端 API

## 技术栈
- Node.js + Express
- MySQL 数据库
- JWT 认证
- bcryptjs 密码加密

## 安装步骤

### 1. 安装 MySQL 数据库
**Windows 用户：**
1. 下载 [MySQL Community Server 8.0](https://dev.mysql.com/downloads/mysql/)
2. 运行安装程序，选择 "Developer Default"
3. 设置 root 用户密码（记住这个密码）
4. 完成安装

### 2. 安装依赖
```bash
cd backend
npm install
```

### 3. 配置环境变量
```bash
# 复制 .env.example 为 .env
cp .env.example .env

# 编辑 .env 文件，修改数据库密码等配置
```

### 4. 初始化数据库
```bash
npm run init-db
```

### 5. 启动服务器
```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

## API 文档

### 认证相关

#### 用户注册
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

#### 用户登录
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}

返回:
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com"
  }
}
```

#### 获取当前用户信息
```
GET /api/auth/me
Authorization: Bearer {token}
```

### 博客相关

#### 获取所有文章
```
GET /api/blog
```

#### 获取单篇文章
```
GET /api/blog/:id
```

#### 创建文章（需要登录）
```
POST /api/blog
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "文章标题",
  "content": "文章内容",
  "excerpt": "文章摘要",
  "category": "技术",
  "image": "https://example.com/image.jpg"
}
```

#### 更新文章（需要登录）
```
PUT /api/blog/:id
Authorization: Bearer {token}
```

#### 删除文章（需要登录）
```
DELETE /api/blog/:id
Authorization: Bearer {token}
```

### 收藏相关

#### 收藏文章
```
POST /api/favorites/:postId
Authorization: Bearer {token}
```

#### 取消收藏
```
DELETE /api/favorites/:postId
Authorization: Bearer {token}
```

#### 获取我的收藏
```
GET /api/favorites
Authorization: Bearer {token}
```

## 数据库结构

### users 表
- id (主键)
- username (用户名)
- email (邮箱)
- password (加密密码)
- avatar (头像URL)
- created_at (创建时间)

### blog_posts 表
- id (主键)
- user_id (作者ID)
- title (标题)
- content (内容)
- excerpt (摘要)
- category (分类)
- image (封面图)
- read_time (阅读时间)
- views (浏览量)
- created_at (创建时间)
- updated_at (更新时间)

### favorites 表
- id (主键)
- user_id (用户ID)
- post_id (文章ID)
- created_at (创建时间)

### comments 表
- id (主键)
- user_id (用户ID)
- post_id (文章ID)
- content (评论内容)
- created_at (创建时间)

## 部署到服务器

### 阿里云/腾讯云 ECS 部署

1. **连接服务器**
```bash
ssh root@你的服务器IP
```

2. **安装 Node.js 和 MySQL**
```bash
# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# 安装 MySQL
yum install -y mysql-server
systemctl start mysqld
systemctl enable mysqld
```

3. **上传代码**
```bash
# 使用 git 或 scp 上传代码
git clone 你的仓库地址
cd graduation_project
```

4. **配置环境**
```bash
cd backend
npm install --production
cp .env.example .env
nano .env  # 修改配置
```

5. **使用 PM2 守护进程**
```bash
npm install -g pm2
pm2 start src/server.js --name "blog-api"
pm2 startup
pm2 save
```

6. **配置 Nginx 反向代理**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 测试

使用 Postman 或 curl 测试 API：

```bash
# 注册用户
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"123456"}'

# 登录
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

