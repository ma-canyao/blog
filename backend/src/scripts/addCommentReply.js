import { query, testConnection } from '../config/database.js';

async function addCommentReplyFeature() {
  try {
    console.log('开始添加评论回复功能...\n');

    await testConnection();

    // 1. 添加 parent_id 字段
    console.log('1. 添加 parent_id 字段到 comments 表...');
    await query(`
      ALTER TABLE comments 
      ADD COLUMN parent_id INT DEFAULT NULL COMMENT '父评论ID，NULL表示顶级评论',
      ADD CONSTRAINT fk_parent_comment 
      FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
    `);
    console.log('✅ parent_id 字段添加成功\n');

    // 2. 添加索引以提高查询性能
    console.log('2. 添加索引...');
    await query(`
      CREATE INDEX idx_parent_id ON comments(parent_id)
    `);
    console.log('✅ 索引添加成功\n');

    console.log('✅ 评论回复功能数据库迁移完成！\n');
    console.log('📝 说明：');
    console.log('  - parent_id = NULL: 顶级评论');
    console.log('  - parent_id = 某ID: 回复该ID的评论');

    process.exit(0);
  } catch (error) {
    console.error('❌ 迁移失败:', error.message);
    process.exit(1);
  }
}

addCommentReplyFeature();

