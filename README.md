# 老人打卡系统

一个专为老人设计的简单打卡签到应用，如果连续2天未打卡，系统会自动发送邮件通知紧急联系人。

## 功能特点

- ✅ 简单的注册流程（只需填写紧急联系人邮箱）
- ✅ 每日打卡签到功能
- ✅ 自动检测未打卡状态
- ✅ 连续2天未打卡自动发送邮件提醒
- ✅ React Native 跨平台支持（iOS/Android）
- ✅ 简洁易用的界面设计

## 项目结构

```
daka/
├── backend/          # Node.js 后端服务
│   ├── server.js    # 主服务器文件
│   ├── database.js  # 数据库操作
│   ├── emailService.js  # 邮件服务
│   ├── checkService.js  # 打卡检查服务
│   └── package.json
├── frontend/        # React Native 前端应用
│   ├── App.js       # 主应用入口
│   ├── screens/     # 页面组件
│   ├── config.js    # 配置文件
│   └── package.json
└── README.md
```

## 安装和运行

### 后端设置

1. 进入后端目录：
```bash
cd backend
```

2. 安装依赖：
```bash
npm install
```

3. 配置环境变量：
```bash
cp .env.example .env
```

编辑 `.env` 文件，填写邮件服务器配置：
```
PORT=3000
DB_PATH=./daka.db
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

**注意**：如果使用 Gmail，需要生成应用专用密码：
1. 登录 Google 账号
2. 启用两步验证
3. 生成应用专用密码
4. 将生成的密码填入 `SMTP_PASS`

4. 启动服务器：
```bash
npm start
# 或开发模式（自动重启）
npm run dev
```

服务器将在 `http://localhost:3000` 运行

### 前端设置

1. 进入前端目录：
```bash
cd frontend
```

2. 安装依赖：
```bash
npm install
```

3. 配置 API 地址：
编辑 `frontend/config.js`，将生产环境的 API 地址修改为实际服务器地址。

4. 启动应用：
```bash
npm start
```

然后按 `i` 启动 iOS 模拟器，或按 `a` 启动 Android 模拟器。

## API 接口

### 注册用户
- **POST** `/api/register`
- **请求体**：
```json
{
  "emergency_email": "contact@example.com"
}
```
- **响应**：
```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "user_id": "uuid",
    "emergency_email": "contact@example.com"
  }
}
```

### 打卡签到
- **POST** `/api/checkin`
- **请求体**：
```json
{
  "user_id": "uuid"
}
```
- **响应**：
```json
{
  "success": true,
  "message": "打卡成功",
  "data": {
    "checkin_date": "2024-01-01",
    "checkin_time": "2024-01-01T10:00:00.000Z"
  }
}
```

### 获取用户信息
- **GET** `/api/user/:user_id`
- **响应**：
```json
{
  "success": true,
  "data": {
    "user_id": "uuid",
    "emergency_email": "contact@example.com",
    "created_at": "2024-01-01T10:00:00.000Z",
    "last_checkin": "2024-01-01",
    "has_checked_in_today": true
  }
}
```

## 部署到 iOS 商店

### 准备工作

1. 注册 Apple Developer 账号（$99/年）
2. 安装 Xcode
3. 配置 Expo 构建

### 构建步骤

1. 安装 Expo CLI：
```bash
npm install -g expo-cli
```

2. 登录 Expo：
```bash
expo login
```

3. 配置 app.json：
- 修改 `bundleIdentifier` 为你的唯一标识符
- 添加应用图标和启动画面

4. 构建 iOS 应用：
```bash
cd frontend
expo build:ios
```

或者使用 EAS Build（推荐）：
```bash
npm install -g eas-cli
eas build --platform ios
```

5. 提交到 App Store：
```bash
expo submit:ios
```

或使用 EAS Submit：
```bash
eas submit --platform ios
```

## 定时任务

系统会在每天上午 9:00 自动检查所有用户的打卡状态。如果发现用户连续 2 天未打卡，会自动发送邮件给紧急联系人。

可以在 `backend/server.js` 中修改 cron 表达式来调整检查时间：
```javascript
// 每天上午 9 点
cron.schedule('0 9 * * *', () => {
  checkAllUsers();
});
```

## 注意事项

1. **邮件服务**：确保邮件服务器配置正确，建议使用 Gmail 或其他可靠的 SMTP 服务
2. **数据库**：默认使用 SQLite，生产环境建议使用 PostgreSQL 或 MySQL
3. **安全性**：生产环境需要添加 HTTPS、API 认证等安全措施
4. **用户ID**：当前使用 UUID，实际部署时可以考虑使用更安全的用户认证机制

## 许可证

MIT
