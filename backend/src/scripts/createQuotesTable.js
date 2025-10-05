import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// 创建语录表的 SQL
const createTableSQL = `
CREATE TABLE IF NOT EXISTS quotes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  content TEXT NOT NULL,
  author VARCHAR(100) DEFAULT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

// 插入初始语录数据
const insertQuotesSQL = `
INSERT INTO quotes (content, author) VALUES 
('代码如诗，技术如画，用心书写每一行代码，记录每一次成长。', '佚名'),
('编程不仅仅是写代码，更是一种思维方式和解决问题的艺术。', '佚名'),
('优秀的程序员不是写出能运行的代码，而是写出易维护、可扩展的代码。', '佚名'),
('学习编程就像学习一门新语言，需要不断练习和实践。', '佚名'),
('每一个 bug 都是一次学习的机会，每一次重构都是一次成长。', '佚名'),
('不要害怕失败，失败是成功之母。在编程的路上，我们都是从失败中成长的。', '佚名'),
('简洁的代码就是最好的文档，清晰的逻辑胜过千言万语。', '佚名'),
('技术是工具，思维是灵魂。掌握技术的同时，更要培养解决问题的能力。', '佚名'),
('今天的努力是为了明天更好的自己，持续学习，永不止步。', '佚名'),
('分享知识，收获成长。在帮助他人的过程中，我们也在不断进步。', '佚名')
ON DUPLICATE KEY UPDATE content=content;
`;

async function createQuotesTable() {
  let connection;
  
  try {
    console.log('🔄 开始创建语录表...');
    
    // 连接到数据库
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'graduation_blog',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ 已连接到数据库');

    // 创建表
    await connection.query(createTableSQL);
    console.log('✅ quotes 表创建成功');

    // 插入初始数据
    await connection.query(insertQuotesSQL);
    console.log('✅ 已插入 10 条初始语录');
    
    console.log('\n📝 语录表结构:');
    console.log('   - id: 主键');
    console.log('   - content: 语录内容');
    console.log('   - author: 作者');
    console.log('   - is_active: 是否启用');
    console.log('   - created_at: 创建时间');
    console.log('   - updated_at: 更新时间');
    
    console.log('\n🎉 语录表创建完成！');
    
  } catch (error) {
    console.error('❌ 创建语录表失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行创建
createQuotesTable();

