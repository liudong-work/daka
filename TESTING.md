# 测试指南

## 后端测试

### 1. 启动服务器

```bash
cd backend
npm install
npm run init  # 初始化目录
cp env.example .env  # 配置环境变量
npm start
```

### 2. 测试注册接口

```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"emergency_email": "test@example.com"}'
```

### 3. 测试打卡接口

```bash
# 替换 USER_ID 为注册时返回的 user_id
curl -X POST http://localhost:3000/api/checkin \
  -H "Content-Type: application/json" \
  -d '{"user_id": "YOUR_USER_ID"}'
```

### 4. 测试获取用户信息

```bash
curl http://localhost:3000/api/user/YOUR_USER_ID
```

### 5. 测试健康检查

```bash
curl http://localhost:3000/api/health
```

### 6. 测试手动触发检查

```bash
# 需要在 .env 中设置 ADMIN_KEY
curl -X POST http://localhost:3000/api/admin/check-all \
  -H "X-Admin-Key: your-admin-key"
```

## 前端测试

### 1. 启动前端

```bash
cd frontend
npm install
npm start
```

### 2. 测试流程

1. **注册测试**
   - 打开应用
   - 输入有效的邮箱地址
   - 点击注册
   - 验证是否成功注册并跳转到打卡页面

2. **打卡测试**
   - 点击"立即打卡"按钮
   - 验证打卡成功提示
   - 验证今日状态变为"已打卡"
   - 再次点击验证是否提示"今天已经打卡过了"

3. **刷新测试**
   - 下拉刷新页面
   - 验证数据是否正确更新

4. **重置测试**
   - 点击"重置应用"
   - 确认重置后需要重新注册

## 邮件功能测试

### 1. 配置邮件服务

在 `backend/.env` 中配置 SMTP 信息。

### 2. 测试邮件发送

方法1：等待定时任务（每天上午9点）

方法2：手动触发检查（需要设置 ADMIN_KEY）

方法3：修改代码临时调整检查时间

### 3. 模拟未打卡状态

可以通过修改数据库或等待2天来测试邮件发送功能。

## 数据库测试

### 1. 查看数据库

```bash
cd backend
sqlite3 daka.db
```

### 2. 查看表结构

```sql
.tables
.schema users
.schema checkins
.schema email_notifications
```

### 3. 查看数据

```sql
SELECT * FROM users;
SELECT * FROM checkins;
SELECT * FROM email_notifications;
```

### 4. 测试数据清理

```sql
-- 删除测试数据（谨慎使用）
DELETE FROM checkins WHERE user_id = 'YOUR_USER_ID';
DELETE FROM email_notifications WHERE user_id = 'YOUR_USER_ID';
DELETE FROM users WHERE id = 'YOUR_USER_ID';
```

## 限流测试

### 测试注册限流（每小时5次）

```bash
for i in {1..6}; do
  curl -X POST http://localhost:3000/api/register \
    -H "Content-Type: application/json" \
    -d '{"emergency_email": "test'$i'@example.com"}'
  echo ""
done
```

第6次请求应该返回 429 错误。

## 错误处理测试

### 1. 无效邮箱测试

```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"emergency_email": "invalid-email"}'
```

### 2. 无效用户ID测试

```bash
curl -X POST http://localhost:3000/api/checkin \
  -H "Content-Type: application/json" \
  -d '{"user_id": "invalid-uuid"}'
```

### 3. 不存在的用户测试

```bash
curl http://localhost:3000/api/user/00000000-0000-0000-0000-000000000000
```

## 性能测试

### 使用 Apache Bench

```bash
# 测试健康检查接口
ab -n 1000 -c 10 http://localhost:3000/api/health
```

## 集成测试场景

### 完整流程测试

1. 注册新用户
2. 立即打卡
3. 查看用户信息
4. 查看打卡历史
5. 查看打卡统计
6. 等待或模拟2天未打卡
7. 验证邮件是否发送

## 常见问题

### 邮件发送失败

- 检查 SMTP 配置
- 检查网络连接
- 查看服务器日志

### 数据库错误

- 检查数据库文件权限
- 确认数据库文件存在
- 查看错误日志

### 前端无法连接后端

- 检查后端是否运行
- 检查 API 地址配置
- 检查 CORS 设置
- 真机测试时使用局域网 IP
