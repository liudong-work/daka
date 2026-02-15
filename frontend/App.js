import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { storage } from './utils/storage';
import RegisterScreen from './screens/RegisterScreen';
import CheckinScreen from './screens/CheckinScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkRegistration();
  }, []);

  const checkRegistration = async () => {
    try {
      const userId = await storage.getUserId();
      setIsRegistered(!!userId);
    } catch (error) {
      console.error('检查注册状态失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null; // 可以添加一个加载屏幕
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isRegistered ? (
          <Stack.Screen name="Register">
            {(props) => <RegisterScreen {...props} onRegister={checkRegistration} />}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Checkin" component={CheckinScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
