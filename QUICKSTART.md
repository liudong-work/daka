# 快速启动指南

## 第一步：设置后端

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 复制环境变量文件
cp env.example .env

# 编辑 .env 文件，填写邮件配置
# 特别注意：如果使用 Gmail，需要生成应用专用密码

# 启动服务器
npm start
```

## 第二步：设置前端

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 修改 config.js 中的 API 地址（如果需要）
# 开发环境默认使用 http://localhost:3000/api

# 启动应用
npm start
```

## 第三步：测试应用

1. 在 Expo 开发工具中，按 `i` 启动 iOS 模拟器
2. 或按 `a` 启动 Android 模拟器
3. 或扫描二维码在真机上测试

## 邮件配置说明

### Gmail 配置步骤：

1. 登录 Google 账号
2. 进入 [Google 账号安全设置](https://myaccount.google.com/security)
3. 启用"两步验证"
4. 生成"应用专用密码"：
   - 访问 [应用专用密码页面](https://myaccount.google.com/apppasswords)
   - 选择"邮件"和"其他设备"
   - 复制生成的16位密码
5. 在 `.env` 文件中：
   ```
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=生成的16位应用专用密码
   ```

### 其他邮件服务商：

- **QQ邮箱**：SMTP_HOST=smtp.qq.com, SMTP_PORT=587
- **163邮箱**：SMTP_HOST=smtp.163.com, SMTP_PORT=25
- **Outlook**：SMTP_HOST=smtp-mail.outlook.com, SMTP_PORT=587

## 常见问题

### 1. 后端启动失败
- 检查端口 3000 是否被占用
- 确认已安装所有依赖：`npm install`

### 2. 前端无法连接后端
- 确认后端服务正在运行
- 检查 `frontend/config.js` 中的 API 地址
- 如果使用真机测试，需要将 localhost 改为电脑的局域网 IP

### 3. 邮件发送失败
- 检查 `.env` 文件中的邮件配置
- 确认 SMTP 服务器地址和端口正确
- 对于 Gmail，必须使用应用专用密码，不能使用普通密码

### 4. iOS 模拟器无法启动
- 确保已安装 Xcode
- 运行 `xcode-select --install` 安装命令行工具

## 下一步

查看 `README.md` 了解完整的部署和配置说明。
