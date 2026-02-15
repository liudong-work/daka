require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const cron = require('node-cron');
const { userDB, checkinDB } = require('./database');
const { verifyEmailConfig } = require('./emailService');
const { checkAllUsers } = require('./checkService');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const logger = require('./middleware/logger');
const { validateRegister, validateCheckin, validateUserId } = require('./middleware/validator');
const rateLimiters = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(logger);

// 验证邮件配置
verifyEmailConfig();

// 定时任务：每天上午9点检查所有用户
cron.schedule('0 9 * * *', () => {
  console.log('执行定时检查任务...');
  checkAllUsers();
});

// 路由：注册用户
app.post('/api/register', rateLimiters.register, validateRegister, async (req, res) => {
  try {
    const { emergency_email } = req.body;
    const userId = uuidv4();
    const user = await userDB.create(userId, emergency_email);

    res.json({
      success: true,
      message: '注册成功',
      data: {
        user_id: user.id,
        emergency_email: user.emergency_email
      }
    });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({
      success: false,
      message: '注册失败，请稍后重试'
    });
  }
});

// 路由：打卡签到
app.post('/api/checkin', rateLimiters.checkin, validateCheckin, async (req, res) => {
  try {
    const { user_id } = req.body;

    // 检查用户是否存在
    const user = await userDB.getById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 检查今天是否已打卡
    const hasCheckedIn = await checkinDB.hasCheckedInToday(user_id);
    if (hasCheckedIn) {
      return res.json({
        success: true,
        message: '今天已经打卡过了',
        data: {
          already_checked: true
        }
      });
    }

    // 添加打卡记录
    const today = new Date().toISOString().split('T')[0];
    const checkin = await checkinDB.add(user_id, today);

    res.json({
      success: true,
      message: '打卡成功',
      data: {
        checkin_date: checkin.checkin_date,
        checkin_time: checkin.checkin_time
      }
    });
  } catch (error) {
    console.error('打卡失败:', error);
    res.status(500).json({
      success: false,
      message: '打卡失败，请稍后重试'
    });
  }
});

// 路由：获取用户信息
app.get('/api/user/:user_id', rateLimiters.general, validateUserId, async (req, res) => {
  try {
    const { user_id } = req.params;
    const user = await userDB.getById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 获取最后一次打卡日期
    const lastCheckin = await checkinDB.getLastCheckin(user_id);
    const hasCheckedInToday = await checkinDB.hasCheckedInToday(user_id);

    res.json({
      success: true,
      data: {
        user_id: user.id,
        emergency_email: user.emergency_email,
        created_at: user.created_at,
        last_checkin: lastCheckin,
        has_checked_in_today: hasCheckedInToday
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败'
    });
  }
});

// 路由：获取打卡历史
app.get('/api/user/:user_id/history', rateLimiters.general, validateUserId, async (req, res) => {
  try {
    const { user_id } = req.params;
    const limit = parseInt(req.query.limit) || 30;

    // 检查用户是否存在
    const user = await userDB.getById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const history = await checkinDB.getHistory(user_id, limit);

    res.json({
      success: true,
      data: {
        user_id,
        history,
        count: history.length
      }
    });
  } catch (error) {
    console.error('获取打卡历史失败:', error);
    res.status(500).json({
      success: false,
      message: '获取打卡历史失败'
    });
  }
});

// 路由：获取打卡统计
app.get('/api/user/:user_id/stats', rateLimiters.general, validateUserId, async (req, res) => {
  try {
    const { user_id } = req.params;

    // 检查用户是否存在
    const user = await userDB.getById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const stats = await checkinDB.getStats(user_id);
    const lastCheckin = await checkinDB.getLastCheckin(user_id);
    const hasCheckedInToday = await checkinDB.hasCheckedInToday(user_id);

    res.json({
      success: true,
      data: {
        user_id,
        ...stats,
        last_checkin: lastCheckin,
        has_checked_in_today: hasCheckedInToday
      }
    });
  } catch (error) {
    console.error('获取打卡统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取打卡统计失败'
    });
  }
});

// 路由：手动触发检查（用于测试，生产环境建议添加认证）
app.post('/api/admin/check-all', async (req, res) => {
  try {
    // 简单的认证检查（生产环境应该使用更安全的方式）
    const adminKey = req.headers['x-admin-key'];
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: '未授权访问'
      });
    }

    await checkAllUsers();

    res.json({
      success: true,
      message: '检查任务已执行'
    });
  } catch (error) {
    console.error('执行检查任务失败:', error);
    res.status(500).json({
      success: false,
      message: '执行检查任务失败'
    });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  const health = {
    status: 'ok',
    message: '服务运行正常',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  };

  // 检查数据库连接
  const { db } = require('./database');
  db.get('SELECT 1', (err) => {
    if (err) {
      health.database = 'disconnected';
      health.status = 'degraded';
    } else {
      health.database = 'connected';
    }
    res.json(health);
  });
});

// 404 处理
app.use(notFoundHandler);

// 错误处理中间件（必须放在最后）
app.use(errorHandler);

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/api/health`);
});
