const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'daka.db');

// 创建数据库连接
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('数据库连接成功');
    initDatabase();
  }
});

// 初始化数据库表
function initDatabase() {
  db.serialize(() => {
    // 用户表
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      emergency_email TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 打卡记录表
    db.run(`CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      checkin_date DATE NOT NULL,
      checkin_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // 邮件提醒记录表（避免重复发送）
    db.run(`CREATE TABLE IF NOT EXISTS email_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      notification_date DATE NOT NULL,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
  });
}

// 用户相关操作
const userDB = {
  // 创建用户
  create: (userId, emergencyEmail) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (id, emergency_email) VALUES (?, ?)',
        [userId, emergencyEmail],
        function(err) {
          if (err) reject(err);
          else resolve({ id: userId, emergency_email: emergencyEmail });
        }
      );
    });
  },

  // 获取用户
  getById: (userId) => {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM users WHERE id = ?',
        [userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }
};

// 打卡相关操作
const checkinDB = {
  // 添加打卡记录
  add: (userId, checkinDate) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO checkins (user_id, checkin_date) VALUES (?, ?)',
        [userId, checkinDate],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, user_id: userId, checkin_date: checkinDate });
        }
      );
    });
  },

  // 获取用户最后一次打卡日期
  getLastCheckin: (userId) => {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT checkin_date FROM checkins WHERE user_id = ? ORDER BY checkin_date DESC LIMIT 1',
        [userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row ? row.checkin_date : null);
        }
      );
    });
  },

  // 检查今天是否已打卡
  hasCheckedInToday: (userId) => {
    return new Promise((resolve, reject) => {
      const today = new Date().toISOString().split('T')[0];
      db.get(
        'SELECT COUNT(*) as count FROM checkins WHERE user_id = ? AND checkin_date = ?',
        [userId, today],
        (err, row) => {
          if (err) reject(err);
          else resolve(row.count > 0);
        }
      );
    });
  },

  // 获取打卡历史记录
  getHistory: (userId, limit = 30) => {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT checkin_date, checkin_time FROM checkins WHERE user_id = ? ORDER BY checkin_date DESC LIMIT ?',
        [userId, limit],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  },

  // 获取打卡统计
  getStats: (userId) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT 
          COUNT(*) as total_checkins,
          MIN(checkin_date) as first_checkin,
          MAX(checkin_date) as last_checkin
        FROM checkins 
        WHERE user_id = ?`,
        [userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row || { total_checkins: 0, first_checkin: null, last_checkin: null });
        }
      );
    });
  }
};

// 邮件通知相关操作
const notificationDB = {
  // 检查今天是否已发送通知
  hasNotifiedToday: (userId) => {
    return new Promise((resolve, reject) => {
      const today = new Date().toISOString().split('T')[0];
      db.get(
        'SELECT COUNT(*) as count FROM email_notifications WHERE user_id = ? AND notification_date = ?',
        [userId, today],
        (err, row) => {
          if (err) reject(err);
          else resolve(row.count > 0);
        }
      );
    });
  },

  // 记录已发送通知
  recordNotification: (userId) => {
    return new Promise((resolve, reject) => {
      const today = new Date().toISOString().split('T')[0];
      db.run(
        'INSERT INTO email_notifications (user_id, notification_date) VALUES (?, ?)',
        [userId, today],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    });
  }
};

// 获取所有需要检查的用户
function getAllUsers() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM users', [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

module.exports = {
  db,
  userDB,
  checkinDB,
  notificationDB,
  getAllUsers
};
