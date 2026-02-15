import axios from 'axios';
import { API_BASE_URL } from '../config';

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 可以在这里添加 token 等认证信息
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // 统一错误处理
    if (error.response) {
      // 服务器返回了错误状态码
      const { status, data } = error.response;
      if (status === 404) {
        error.message = '请求的资源不存在';
      } else if (status === 500) {
        error.message = '服务器错误，请稍后重试';
      } else if (data && data.message) {
        error.message = data.message;
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      error.message = '网络连接失败，请检查网络设置';
    } else {
      // 其他错误
      error.message = error.message || '请求失败，请稍后重试';
    }
    return Promise.reject(error);
  }
);

// API 方法
export const api = {
  // 注册用户
  register: async (emergencyEmail) => {
    const response = await apiClient.post('/register', {
      emergency_email: emergencyEmail,
    });
    return response.data;
  },

  // 打卡签到
  checkin: async (userId) => {
    const response = await apiClient.post('/checkin', {
      user_id: userId,
    });
    return response.data;
  },

  // 获取用户信息
  getUserInfo: async (userId) => {
    const response = await apiClient.get(`/user/${userId}`);
    return response.data;
  },

  // 健康检查
  healthCheck: async () => {
    const response = await apiClient.get('/health');
    return response.data;
  },

  // 获取打卡历史
  getCheckinHistory: async (userId, limit = 30) => {
    const response = await apiClient.get(`/user/${userId}/history`, {
      params: { limit }
    });
    return response.data;
  },

  // 获取打卡统计
  getCheckinStats: async (userId) => {
    const response = await apiClient.get(`/user/${userId}/stats`);
    return response.data;
  },
};

export default apiClient;
