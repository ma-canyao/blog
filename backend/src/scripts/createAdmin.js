import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function createAdmin() {
  let connection;
  
  try {
    console.log('🔄 开始创建管理员账号...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'graduation_blog',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ 已连接到数据库');

    // 管理员账号信息
    const adminUsername = 'admin';
    const adminEmail = 'admin@example.com';
    const adminPassword = 'admin123456'; // 请在创建后修改密码

    // 检查管理员是否已存在
    const [existingAdmin] = await connection.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [adminUsername, adminEmail]
    );

    if (existingAdmin.length > 0) {
      console.log('⚠️  管理员账号已存在');
      console.log('   用户名:', adminUsername);
      console.log('   邮箱:', adminEmail);
      
      // 更新为管理员角色
      await connection.query(
        'UPDATE users SET role = "admin" WHERE username = ? OR email = ?',
        [adminUsername, adminEmail]
      );
      console.log('✅ 已将现有账号更新为管理员角色');
      return;
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // 创建管理员账号
    await connection.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, "admin")',
      [adminUsername, adminEmail, hashedPassword]
    );

    console.log('\n✅ 管理员账号创建成功！');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 用户名:', adminUsername);
    console.log('📧 邮箱:', adminEmail);
    console.log('🔑 密码:', adminPassword);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚠️  请登录后立即修改密码！');
    
  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createAdmin();

