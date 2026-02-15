// 数据验证中间件

// 验证邮箱格式
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// 验证UUID格式
function isValidUUID(uuid) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// 注册请求验证
const validateRegister = (req, res, next) => {
  const { emergency_email } = req.body;

  if (!emergency_email) {
    return res.status(400).json({
      success: false,
      message: '紧急联系人邮箱不能为空'
    });
  }

  if (typeof emergency_email !== 'string') {
    return res.status(400).json({
      success: false,
      message: '紧急联系人邮箱格式错误'
    });
  }

  const trimmedEmail = emergency_email.trim();

  if (trimmedEmail.length === 0) {
    return res.status(400).json({
      success: false,
      message: '紧急联系人邮箱不能为空'
    });
  }

  if (trimmedEmail.length > 255) {
    return res.status(400).json({
      success: false,
      message: '紧急联系人邮箱长度不能超过255个字符'
    });
  }

  if (!isValidEmail(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: '请输入有效的邮箱地址'
    });
  }

  // 将验证后的邮箱保存到请求对象中
  req.body.emergency_email = trimmedEmail;
  next();
};

// 打卡请求验证
const validateCheckin = (req, res, next) => {
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: '用户ID不能为空'
    });
  }

  if (typeof user_id !== 'string') {
    return res.status(400).json({
      success: false,
      message: '用户ID格式错误'
    });
  }

  if (!isValidUUID(user_id.trim())) {
    return res.status(400).json({
      success: false,
      message: '用户ID格式无效'
    });
  }

  req.body.user_id = user_id.trim();
  next();
};

// 用户ID参数验证
const validateUserId = (req, res, next) => {
  const { user_id } = req.params;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: '用户ID不能为空'
    });
  }

  if (!isValidUUID(user_id)) {
    return res.status(400).json({
      success: false,
      message: '用户ID格式无效'
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateCheckin,
  validateUserId,
  isValidEmail,
  isValidUUID
};
