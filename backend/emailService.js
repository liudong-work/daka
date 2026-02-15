const nodemailer = require('nodemailer');

// 创建邮件传输器
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// 发送提醒邮件
async function sendReminderEmail(emergencyEmail, daysMissed) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: emergencyEmail,
    subject: '【重要提醒】老人打卡签到提醒',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d32f2f;">重要提醒</h2>
        <p>您好，</p>
        <p>这是来自老人打卡系统的自动提醒。</p>
        <p style="background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;">
          <strong>您的家人已经连续 <span style="color: #d32f2f; font-size: 18px;">${daysMissed}</span> 天没有进行打卡签到了。</strong>
        </p>
        <p>请您及时联系确认家人的安全情况。</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          此邮件由老人打卡系统自动发送，请勿回复。
        </p>
      </div>
    `,
    text: `重要提醒：您的家人已经连续 ${daysMissed} 天没有进行打卡签到了，请您及时联系确认家人的安全情况。`
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('邮件发送成功:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('邮件发送失败:', error);
    return { success: false, error: error.message };
  }
}

// 验证邮件配置
async function verifyEmailConfig() {
  try {
    await transporter.verify();
    console.log('邮件服务器配置验证成功');
    return true;
  } catch (error) {
    console.error('邮件服务器配置验证失败:', error);
    return false;
  }
}

module.exports = {
  sendReminderEmail,
  verifyEmailConfig
};
