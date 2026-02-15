// 简单的内存限流中间件（生产环境建议使用 redis）

const rateLimitMap = new Map();

// 清理过期记录（每5分钟）
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateLimitMap.entries()) {
    if (now - value.resetTime > 0) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);

// 创建限流中间件
function createRateLimiter(windowMs = 15 * 60 * 1000, max = 100) {
  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    if (!rateLimitMap.has(key)) {
      rateLimitMap.set(key, {
        count: 1,
        resetTime: now + windowMs
      });
      return next();
    }

    const record = rateLimitMap.get(key);

    // 如果窗口已过期，重置
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return next();
    }

    // 检查是否超过限制
    if (record.count >= max) {
      return res.status(429).json({
        success: false,
        message: '请求过于频繁，请稍后再试',
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      });
    }

    record.count++;
    next();
  };
}

// 不同端点的限流配置
const rateLimiters = {
  // 注册接口：每小时最多5次
  register: createRateLimiter(60 * 60 * 1000, 5),
  
  // 打卡接口：每分钟最多10次
  checkin: createRateLimiter(60 * 1000, 10),
  
  // 其他接口：每分钟最多30次
  general: createRateLimiter(60 * 1000, 30)
};

module.exports = rateLimiters;
