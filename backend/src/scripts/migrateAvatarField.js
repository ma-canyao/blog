import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// 修改 avatar 字段为 LONGTEXT 类型以支持 base64 图片存储
const migrateSQL = `
ALTER TABLE users 
MODIFY COLUMN avatar LONGTEXT DEFAULT NULL;
`;

async function migrateDatabase() {
  let connection;
  
  try {
    console.log('🔄 开始迁移数据库...');
    
    // 连接到数据库
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'graduation_blog',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ 已连接到数据库');

    // 执行迁移 SQL
    await connection.query(migrateSQL);
    
    console.log('✅ 数据库迁移成功！');
    console.log('📝 avatar 字段已从 VARCHAR(255) 修改为 LONGTEXT');
    console.log('🎉 现在可以存储 base64 编码的图片了');
    
  } catch (error) {
    console.error('❌ 数据库迁移失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行迁移
migrateDatabase();

