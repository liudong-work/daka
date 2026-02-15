# 故障排除指南

## "Failed to download remote update" 错误

### 原因
Expo Go 无法连接到开发服务器，通常是因为：
- Expo 服务器未运行
- 网络连接问题
- 防火墙阻止连接
- IP 地址配置错误

### 解决方法

#### 方法1：使用局域网模式（推荐）

```bash
cd /Users/liudong/Desktop/daka/frontend
npx expo start --lan --clear
```

这会：
- 使用局域网模式
- 清除缓存
- 显示正确的局域网地址

#### 方法2：使用隧道模式

如果局域网不工作：

```bash
cd /Users/liudong/Desktop/daka/frontend
npx expo start --tunnel
```

注意：隧道模式需要 Expo 账号，但更稳定。

#### 方法3：检查网络连接

1. **确保手机和电脑在同一 Wi-Fi**
   ```bash
   # 查看电脑 IP
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

2. **检查防火墙**
   - macOS: 系统设置 > 网络 > 防火墙
   - 确保允许 Node.js 和 Expo 通过防火墙

3. **测试连接**
   ```bash
   # 在手机上打开浏览器，访问：
   http://YOUR_IP:8081
   # 应该能看到 Expo 开发工具页面
   ```

#### 方法4：手动指定 IP

如果自动检测不工作：

```bash
# 查找电脑 IP
ifconfig | grep "inet " | grep -v 127.0.0.1

# 使用指定 IP 启动
EXPO_DEVTOOLS_LISTEN_ADDRESS=0.0.0.0 npx expo start --lan
```

#### 方法5：重启所有服务

```bash
# 1. 停止所有 Expo 进程
pkill -f "expo"

# 2. 重启后端
cd backend
npm start

# 3. 重启前端（新终端）
cd frontend
npx expo start --lan --clear
```

## 其他常见错误

### 网络请求失败

**错误**: "Network request failed" 或 "无法连接到服务器"

**解决**:
1. 检查后端是否运行：`curl http://localhost:3000/api/health`
2. 检查 `config.js` 中的 IP 地址是否正确
3. 确保手机和电脑在同一网络

### 应用无法加载

**错误**: 应用一直显示加载中

**解决**:
1. 清除 Expo Go 缓存：在 Expo Go 中长按项目，选择"清除缓存"
2. 重新扫描二维码
3. 检查网络连接

### 端口被占用

**错误**: "Port 8081 is already in use"

**解决**:
```bash
# 查找占用端口的进程
lsof -ti:8081

# 停止进程
kill -9 $(lsof -ti:8081)

# 或使用其他端口
npx expo start --port 8082
```

## 快速检查清单

- [ ] 后端服务运行中（端口 3000）
- [ ] Expo 服务器运行中（端口 8081）
- [ ] 手机和电脑在同一 Wi-Fi
- [ ] 防火墙允许连接
- [ ] IP 地址配置正确
- [ ] Expo Go 应用已安装

## 获取帮助

如果以上方法都不行：

1. 查看 Expo 日志：终端中会显示详细错误信息
2. 检查 Expo Go 版本：确保使用最新版本
3. 尝试使用 Web 版本：`npx expo start --web`
