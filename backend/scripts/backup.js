// 数据库备份脚本

const fs = require('fs');
const path = require('path');
const { db } = require('../database');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../daka.db');
const BACKUP_DIR = path.join(__dirname, '../backups');

// 确保备份目录存在
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function backupDatabase() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFileName = `daka-backup-${timestamp}.db`;
  const backupPath = path.join(BACKUP_DIR, backupFileName);

  try {
    // 复制数据库文件
    fs.copyFileSync(DB_PATH, backupPath);
    console.log(`数据库备份成功: ${backupPath}`);

    // 清理旧备份（保留最近30天的备份）
    cleanupOldBackups();

    return backupPath;
  } catch (error) {
    console.error('数据库备份失败:', error);
    throw error;
  }
}

function cleanupOldBackups() {
  try {
    const files = fs.readdirSync(BACKUP_DIR);
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);

    files.forEach(file => {
      if (file.startsWith('daka-backup-') && file.endsWith('.db')) {
        const filePath = path.join(BACKUP_DIR, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtimeMs < thirtyDaysAgo) {
          fs.unlinkSync(filePath);
          console.log(`已删除旧备份: ${file}`);
        }
      }
    });
  } catch (error) {
    console.error('清理旧备份失败:', error);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  backupDatabase();
  process.exit(0);
}

module.exports = { backupDatabase, cleanupOldBackups };
