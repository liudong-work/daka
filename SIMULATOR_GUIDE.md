# 模拟器测试指南

## 准备工作

### 1. 启动后端服务

首先确保后端服务正在运行：

```bash
cd backend
npm install
npm run init
cp env.example .env
# 编辑 .env 配置邮件（可选，测试时可以跳过）
npm start
```

后端应该在 `http://localhost:3000` 运行。

### 2. 检查后端是否正常

在浏览器中访问：`http://localhost:3000/api/health`

应该看到：
```json
{
  "status": "ok",
  "message": "服务运行正常",
  ...
}
```

## iOS 模拟器测试

### 1. 安装依赖

```bash
cd frontend
npm install
```

### 2. 启动 iOS 模拟器

```bash
npm run ios
```

或者：

```bash
npm start
# 然后按 'i' 键启动 iOS 模拟器
```

### 3. 配置说明

iOS 模拟器可以直接访问 `localhost`，所以配置已经自动设置为：
- API 地址：`http://localhost:3000/api`

### 4. 测试步骤

1. 应用启动后，会显示注册界面
2. 输入一个测试邮箱，例如：`test@example.com`
3. 点击"注册"按钮
4. 注册成功后会自动跳转到打卡页面
5. 点击"立即打卡"按钮进行打卡测试
6. 下拉刷新可以更新数据

## Android 模拟器测试

### 1. 安装依赖

```bash
cd frontend
npm install
```

### 2. 启动 Android 模拟器

确保 Android 模拟器已经启动（可以通过 Android Studio 启动）。

### 3. 启动应用

```bash
npm run android
```

或者：

```bash
npm start
# 然后按 'a' 键启动 Android 模拟器
```

### 4. 配置说明

Android 模拟器需要使用 `10.0.2.2` 来访问宿主机的 `localhost`，配置已经自动设置：
- API 地址：`http://10.0.2.2:3000/api`

### 5. 测试步骤

与 iOS 模拟器相同。

## 真机测试

### iOS 真机

1. 确保手机和电脑在同一个 Wi-Fi 网络
2. 查找电脑的局域网 IP 地址：
   ```bash
   # macOS/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Windows
   ipconfig
   ```
3. 修改 `frontend/config.js`，将 API 地址改为：
   ```javascript
   export const API_BASE_URL = 'http://YOUR_IP_ADDRESS:3000/api';
   ```
   例如：`http://192.168.1.100:3000/api`

### Android 真机

1. 确保手机和电脑在同一个 Wi-Fi 网络
2. 查找电脑的局域网 IP 地址（同上）
3. 修改 `frontend/config.js`，将 API 地址改为电脑的 IP

## 常见问题

### 1. 无法连接到后端

**iOS 模拟器：**
- 确认后端服务正在运行
- 检查 `http://localhost:3000/api/health` 是否可以访问
- 检查防火墙设置

**Android 模拟器：**
- 确认后端服务正在运行
- 确认使用的是 `10.0.2.2` 而不是 `localhost`
- 检查模拟器的网络设置

**真机：**
- 确认手机和电脑在同一 Wi-Fi
- 确认电脑防火墙允许 3000 端口
- 使用电脑的局域网 IP，不是 localhost

### 2. 网络请求失败

- 检查后端 CORS 配置
- 检查后端是否正常运行
- 查看 Expo 开发工具中的错误信息

### 3. 应用无法启动

- 确保已安装所有依赖：`npm install`
- 清除缓存：`expo start -c`
- 检查 Node.js 版本（建议 16+）

### 4. 模拟器无法打开

**iOS：**
- 确保已安装 Xcode
- 运行 `xcode-select --install` 安装命令行工具

**Android：**
- 确保已安装 Android Studio
- 确保已创建并启动 Android 模拟器

## 调试技巧

### 1. 查看网络请求

在 Expo 开发工具中可以看到所有网络请求的日志。

### 2. 查看控制台日志

- iOS：在 Xcode 中查看控制台
- Android：运行 `adb logcat` 查看日志

### 3. 使用 React Native Debugger

可以安装 React Native Debugger 进行更详细的调试。

### 4. 测试 API 连接

在应用中添加一个测试按钮，直接调用健康检查接口：

```javascript
import { api } from './utils/api';

const testConnection = async () => {
  try {
    const result = await api.healthCheck();
    console.log('连接成功:', result);
    Alert.alert('成功', '后端连接正常');
  } catch (error) {
    console.error('连接失败:', error);
    Alert.alert('失败', error.message);
  }
};
```

## 快速测试清单

- [ ] 后端服务运行在 3000 端口
- [ ] 可以访问 `http://localhost:3000/api/health`
- [ ] 前端依赖已安装
- [ ] 模拟器已启动
- [ ] 应用成功启动
- [ ] 可以注册新用户
- [ ] 可以打卡
- [ ] 可以查看用户信息
- [ ] 下拉刷新正常工作

## 下一步

测试通过后，可以：
1. 测试邮件发送功能（需要配置 SMTP）
2. 测试定时任务（需要等待或手动触发）
3. 准备部署到生产环境
