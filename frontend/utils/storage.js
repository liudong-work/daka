import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USER_ID: 'user_id',
};

export const storage = {
  // 保存用户ID
  saveUserId: async (userId) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_ID, userId);
      return true;
    } catch (error) {
      console.error('保存用户ID失败:', error);
      return false;
    }
  },

  // 获取用户ID
  getUserId: async () => {
    try {
      const userId = await AsyncStorage.getItem(STORAGE_KEYS.USER_ID);
      return userId;
    } catch (error) {
      console.error('获取用户ID失败:', error);
      return null;
    }
  },

  // 清除用户ID
  clearUserId: async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_ID);
      return true;
    } catch (error) {
      console.error('清除用户ID失败:', error);
      return false;
    }
  },

  // 清除所有数据
  clearAll: async () => {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      console.error('清除所有数据失败:', error);
      return false;
    }
  },
};
