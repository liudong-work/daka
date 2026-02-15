# 部署指南

## 后端部署

### 使用 PM2 部署（推荐）

1. 安装 PM2：
```bash
npm install -g pm2
```

2. 创建 PM2 配置文件 `backend/ecosystem.config.js`：
```javascript
module.exports = {
  apps: [{
    name: 'daka-backend',
    script: './server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

3. 启动应用：
```bash
cd backend
pm2 start ecosystem.config.js
```

4. 设置开机自启：
```bash
pm2 startup
pm2 save
```

### 使用 Docker 部署

1. 创建 `backend/Dockerfile`：
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

2. 构建和运行：
```bash
docker build -t daka-backend ./backend
docker run -d -p 3000:3000 --env-file ./backend/.env daka-backend
```

### 使用云服务部署

#### Heroku

1. 安装 Heroku CLI
2. 登录：`heroku login`
3. 创建应用：`heroku create daka-backend`
4. 设置环境变量：`heroku config:set SMTP_USER=...`
5. 部署：`git push heroku main`

#### Railway

1. 连接 GitHub 仓库
2. 设置环境变量
3. 自动部署

#### VPS (Ubuntu)

1. 安装 Node.js 和 PM2
2. 克隆代码
3. 配置环境变量
4. 使用 PM2 启动

## 前端部署到 iOS App Store

### 使用 EAS Build（推荐）

1. 安装 EAS CLI：
```bash
npm install -g eas-cli
```

2. 登录 Expo：
```bash
eas login
```

3. 配置项目：
```bash
cd frontend
eas build:configure
```

4. 更新 `eas.json` 配置：
- 修改 `bundleIdentifier` 为你的唯一标识符
- 配置 Apple Developer 账号信息

5. 构建 iOS 应用：
```bash
eas build --platform ios --profile production
```

6. 构建完成后，下载 IPA 文件

7. 提交到 App Store：
```bash
eas submit --platform ios
```

### 使用 Expo Application Services

1. 在 Expo 网站创建项目
2. 配置构建设置
3. 触发构建
4. 下载并提交到 App Store

### 手动提交到 App Store

1. 使用 Xcode：
   - 打开 `.xcworkspace` 文件
   - 选择 "Product" > "Archive"
   - 在 Organizer 中提交到 App Store

2. 使用 Transporter：
   - 下载 IPA 文件
   - 使用 Transporter 应用上传

## 环境变量配置

### 后端环境变量

生产环境需要设置以下变量：

```bash
NODE_ENV=production
PORT=3000
DB_PATH=/path/to/daka.db
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

### 前端配置

修改 `frontend/config.js` 中的生产环境 API 地址：

```javascript
export const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://your-production-api.com/api';
```

## 安全检查清单

- [ ] 使用 HTTPS
- [ ] 配置 CORS 白名单
- [ ] 添加 API 限流
- [ ] 使用环境变量存储敏感信息
- [ ] 定期备份数据库
- [ ] 监控服务器日志
- [ ] 设置错误告警

## 监控和维护

### 日志监控

使用 PM2 查看日志：
```bash
pm2 logs daka-backend
```

### 数据库备份

定期备份 SQLite 数据库：
```bash
cp daka.db daka.db.backup.$(date +%Y%m%d)
```

### 性能监控

考虑使用以下服务：
- Sentry（错误监控）
- New Relic（性能监控）
- LogRocket（用户会话回放）

## 常见问题

### 邮件发送失败

1. 检查 SMTP 配置
2. 确认防火墙设置
3. 检查邮件服务商限制

### 应用无法连接后端

1. 检查 API 地址配置
2. 确认 CORS 设置
3. 检查网络连接

### iOS 构建失败

1. 检查证书配置
2. 确认 Bundle Identifier 唯一
3. 检查 Xcode 版本兼容性
