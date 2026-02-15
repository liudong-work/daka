import { Platform } from 'react-native';
import Constants from 'expo-constants';

// API配置
// 开发环境使用本地服务器，生产环境需要修改为实际服务器地址
const getApiBaseUrl = () => {
  if (!__DEV__) {
    // 生产环境
    return 'https://your-production-server.com/api';
  }

  // Web 端（浏览器）直接连本机后端
  if (Platform.OS === 'web') {
    return 'http://localhost:3000/api';
  }

  // 开发环境 - 根据平台和运行环境选择正确的地址
  const isDevice = Constants.executionEnvironment === 'standalone' || 
                   Constants.executionEnvironment === 'bare' ||
                   (typeof Constants.isDevice !== 'undefined' && Constants.isDevice);
  
  // 真机环境（包括 Expo Go），使用电脑的局域网 IP
  if (isDevice) {
    return 'http://192.168.1.2:3000/api';
  }

  // 模拟器环境
  if (Platform.OS === 'android') {
    // Android 模拟器使用 10.0.2.2 访问宿主机 localhost
    return 'http://10.0.2.2:3000/api';
  } else {
    // iOS 模拟器可以直接使用 localhost
    return 'http://localhost:3000/api';
  }
};

export const API_BASE_URL = getApiBaseUrl();

// 如果 IP 地址不同，请修改上面的 192.168.1.3 为你的电脑 IP
// 查找 IP: ifconfig | grep "inet " | grep -v 127.0.0.1
