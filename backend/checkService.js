const { getAllUsers, checkinDB, notificationDB } = require('./database');
const { sendReminderEmail } = require('./emailService');

// 计算两个日期之间的天数差
function daysBetween(date1, date2) {
  const oneDay = 24 * 60 * 60 * 1000;
  const firstDate = new Date(date1);
  const secondDate = new Date(date2);
  return Math.round(Math.abs((firstDate - secondDate) / oneDay));
}

// 检查用户是否需要发送提醒
async function checkUserStatus(user) {
  try {
    const lastCheckin = await checkinDB.getLastCheckin(user.id);
    
    if (!lastCheckin) {
      // 如果从未打卡，检查注册时间
      const registrationDate = new Date(user.created_at).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      const daysSinceRegistration = daysBetween(registrationDate, today);
      
      if (daysSinceRegistration >= 2) {
        // 检查今天是否已发送过通知
        const hasNotified = await notificationDB.hasNotifiedToday(user.id);
        if (!hasNotified) {
          await sendReminderEmail(user.emergency_email, daysSinceRegistration);
          await notificationDB.recordNotification(user.id);
          console.log(`已发送提醒邮件给用户 ${user.id} 的紧急联系人`);
        }
      }
      return;
    }

    // 计算距离最后一次打卡的天数
    const today = new Date().toISOString().split('T')[0];
    const daysMissed = daysBetween(lastCheckin, today);
    
    if (daysMissed >= 2) {
      // 检查今天是否已发送过通知
      const hasNotified = await notificationDB.hasNotifiedToday(user.id);
      if (!hasNotified) {
        await sendReminderEmail(user.emergency_email, daysMissed);
        await notificationDB.recordNotification(user.id);
        console.log(`已发送提醒邮件给用户 ${user.id} 的紧急联系人，已连续 ${daysMissed} 天未打卡`);
      }
    }
  } catch (error) {
    console.error(`检查用户 ${user.id} 状态时出错:`, error);
  }
}

// 检查所有用户并发送提醒
async function checkAllUsers() {
  try {
    console.log('开始检查所有用户的打卡状态...');
    const users = await getAllUsers();
    
    if (users.length === 0) {
      console.log('没有用户需要检查');
      return;
    }

    console.log(`找到 ${users.length} 个用户，开始检查...`);
    
    for (const user of users) {
      await checkUserStatus(user);
    }
    
    console.log('所有用户检查完成');
  } catch (error) {
    console.error('检查用户状态时出错:', error);
  }
}

module.exports = {
  checkAllUsers,
  checkUserStatus
};
