# API 文档

## 基础信息

- **Base URL**: `http://localhost:3000/api` (开发环境)
- **Content-Type**: `application/json`
- **字符编码**: UTF-8

## 响应格式

所有API响应都遵循以下格式：

```json
{
  "success": true,
  "message": "操作成功",
  "data": {}
}
```

错误响应：

```json
{
  "success": false,
  "message": "错误信息"
}
```

## 接口列表

### 1. 注册用户

注册新用户，只需提供紧急联系人邮箱。

- **URL**: `/api/register`
- **Method**: `POST`
- **限流**: 每小时最多5次

**请求体**:
```json
{
  "emergency_email": "contact@example.com"
}
```

**响应**:
```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "emergency_email": "contact@example.com"
  }
}
```

**错误码**:
- `400`: 邮箱格式错误或为空
- `429`: 请求过于频繁

---

### 2. 打卡签到

用户进行每日打卡签到。

- **URL**: `/api/checkin`
- **Method**: `POST`
- **限流**: 每分钟最多10次

**请求体**:
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**响应**:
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

如果今天已打卡：
```json
{
  "success": true,
  "message": "今天已经打卡过了",
  "data": {
    "already_checked": true
  }
}
```

**错误码**:
- `400`: 用户ID格式错误
- `404`: 用户不存在
- `429`: 请求过于频繁

---

### 3. 获取用户信息

获取用户的基本信息和打卡状态。

- **URL**: `/api/user/:user_id`
- **Method**: `GET`
- **限流**: 每分钟最多30次

**路径参数**:
- `user_id`: 用户ID (UUID格式)

**响应**:
```json
{
  "success": true,
  "data": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "emergency_email": "contact@example.com",
    "created_at": "2024-01-01T10:00:00.000Z",
    "last_checkin": "2024-01-01",
    "has_checked_in_today": true
  }
}
```

**错误码**:
- `400`: 用户ID格式错误
- `404`: 用户不存在

---

### 4. 获取打卡历史

获取用户的打卡历史记录。

- **URL**: `/api/user/:user_id/history`
- **Method**: `GET`
- **限流**: 每分钟最多30次

**路径参数**:
- `user_id`: 用户ID (UUID格式)

**查询参数**:
- `limit`: 返回记录数量（默认30，最大100）

**响应**:
```json
{
  "success": true,
  "data": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "history": [
      {
        "checkin_date": "2024-01-01",
        "checkin_time": "2024-01-01T10:00:00.000Z"
      },
      {
        "checkin_date": "2023-12-31",
        "checkin_time": "2023-12-31T09:30:00.000Z"
      }
    ],
    "count": 2
  }
}
```

---

### 5. 获取打卡统计

获取用户的打卡统计数据。

- **URL**: `/api/user/:user_id/stats`
- **Method**: `GET`
- **限流**: 每分钟最多30次

**路径参数**:
- `user_id`: 用户ID (UUID格式)

**响应**:
```json
{
  "success": true,
  "data": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "total_checkins": 30,
    "first_checkin": "2023-12-01",
    "last_checkin": "2024-01-01",
    "has_checked_in_today": true
  }
}
```

---

### 6. 健康检查

检查服务运行状态。

- **URL**: `/api/health`
- **Method**: `GET`
- **限流**: 无

**响应**:
```json
{
  "status": "ok",
  "message": "服务运行正常",
  "timestamp": "2024-01-01T10:00:00.000Z",
  "uptime": 3600,
  "environment": "production",
  "database": "connected"
}
```

---

### 7. 手动触发检查（管理员）

手动触发检查所有用户的打卡状态（需要管理员密钥）。

- **URL**: `/api/admin/check-all`
- **Method**: `POST`
- **限流**: 无

**请求头**:
```
X-Admin-Key: your-admin-key
```

**响应**:
```json
{
  "success": true,
  "message": "检查任务已执行"
}
```

**错误码**:
- `401`: 未授权（管理员密钥错误）

---

## 限流说明

API 接口实施了限流保护：

- **注册接口**: 每小时最多5次请求
- **打卡接口**: 每分钟最多10次请求
- **其他接口**: 每分钟最多30次请求

超过限制时返回 `429` 状态码，响应中包含 `retryAfter` 字段（秒数），表示需要等待的时间。

## 错误码说明

- `400`: 请求参数错误
- `401`: 未授权访问
- `404`: 资源不存在
- `429`: 请求过于频繁
- `500`: 服务器内部错误

## 注意事项

1. 所有时间字段使用 ISO 8601 格式
2. 用户ID使用UUID v4格式
3. 邮箱地址需要符合标准邮箱格式
4. 生产环境建议使用HTTPS
5. 管理员接口需要设置 `ADMIN_KEY` 环境变量
