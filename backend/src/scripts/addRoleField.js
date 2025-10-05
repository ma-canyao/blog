import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addRoleField() {
  let connection;
  
  try {
    console.log('🔄 开始添加用户角色字段...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'graduation_blog',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ 已连接到数据库');

    // 检查 role 字段是否已存在
    const [columns] = await connection.query(
      'SHOW COLUMNS FROM users LIKE "role"'
    );

    if (columns.length > 0) {
      console.log('⚠️  role 字段已存在，无需添加');
      return;
    }

    // 添加 role 字段
    await connection.query(`
      ALTER TABLE users 
      ADD COLUMN role ENUM('user', 'admin') DEFAULT 'user' NOT NULL
      AFTER bio
    `);

    console.log('✅ 成功添加 role 字段到 users 表');
    console.log('📝 默认值: user');
    console.log('📝 可选值: user, admin');
    
  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addRoleField();

