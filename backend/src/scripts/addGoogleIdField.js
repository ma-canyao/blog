import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addGoogleIdField() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('正在添加 google_id 字段到 users 表...');
    
    // 检查字段是否已存在
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM users LIKE 'google_id'"
    );

    if (columns.length > 0) {
      console.log('✅ google_id 字段已存在');
    } else {
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN google_id VARCHAR(255) NULL UNIQUE AFTER avatar
      `);
      console.log('✅ 成功添加 google_id 字段');
    }

    console.log('\n✅ 数据库更新完成！');
  } catch (error) {
    console.error('❌ 错误:', error);
  } finally {
    await connection.end();
  }
}

addGoogleIdField();

