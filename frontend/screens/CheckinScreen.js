import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView
} from 'react-native';
import { api } from '../utils/api';
import { storage } from '../utils/storage';
import { formatDate, getDaysSince, formatDateTime } from '../utils/dateFormat';

export default function CheckinScreen() {
  const [userInfo, setUserInfo] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      const userId = await storage.getUserId();
      if (!userId) {
        Alert.alert('错误', '未找到用户信息，请重新注册');
        return;
      }

      setLoading(true);
      const [userResponse, statsResponse] = await Promise.all([
        api.getUserInfo(userId),
        api.getCheckinStats(userId).catch(() => null) // 如果失败不影响主流程
      ]);
      
      if (userResponse.success) {
        setUserInfo(userResponse.data);
      } else {
        Alert.alert('错误', userResponse.message || '获取用户信息失败');
      }

      if (statsResponse && statsResponse.success) {
        setStats(statsResponse.data);
      }
    } catch (error) {
      console.error('加载用户信息错误:', error);
      Alert.alert('错误', error.message || '网络错误，请检查网络连接');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCheckin = async () => {
    try {
      const userId = await storage.getUserId();
      if (!userId) {
        Alert.alert('错误', '未找到用户信息');
        return;
      }

      setCheckingIn(true);
      const response = await api.checkin(userId);

      if (response.success) {
        if (response.data.already_checked) {
          Alert.alert('提示', '您今天已经打卡过了');
        } else {
          Alert.alert('成功', '打卡成功！');
        }
        // 刷新用户信息
        loadUserInfo();
      } else {
        Alert.alert('打卡失败', response.message || '请稍后重试');
      }
    } catch (error) {
      console.error('打卡错误:', error);
      Alert.alert('打卡失败', error.message || '网络错误，请检查网络连接后重试');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleReset = async () => {
    Alert.alert(
      '重置应用',
      '确定要重置应用吗？这将清除所有数据，需要重新注册。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            await storage.clearAll();
            Alert.alert('提示', '已重置，请重新注册', [
              {
                text: '确定',
                onPress: () => {
                  // 重新加载应用
                  loadUserInfo();
                }
              }
            ]);
          }
        }
      ]
    );
  };

  if (loading && !userInfo) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadUserInfo} />
      }
    >
      <View style={styles.content}>
        <Text style={styles.title}>每日打卡</Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>紧急联系人邮箱：</Text>
            <Text style={styles.infoValue}>{userInfo?.emergency_email || '加载中...'}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>最后打卡日期：</Text>
            <Text style={styles.infoValue}>
              {formatDate(userInfo?.last_checkin)}
              {userInfo?.last_checkin && (() => {
                const days = getDaysSince(userInfo.last_checkin);
                return days && days > 0 ? ` (${days}天前)` : '';
              })()}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>今日状态：</Text>
            <Text style={[styles.infoValue, styles.statusText]}>
              {userInfo?.has_checked_in_today ? '✓ 已打卡' : '✗ 未打卡'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.checkinButton,
            (checkingIn || userInfo?.has_checked_in_today) && styles.checkinButtonDisabled
          ]}
          onPress={handleCheckin}
          disabled={checkingIn || userInfo?.has_checked_in_today}
        >
          {checkingIn ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkinButtonText}>
              {userInfo?.has_checked_in_today ? '今日已打卡' : '立即打卡'}
            </Text>
          )}
        </TouchableOpacity>

        {stats && (
          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>打卡统计</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.total_checkins || 0}</Text>
                <Text style={styles.statLabel}>总打卡次数</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {stats.first_checkin ? formatDate(stats.first_checkin) : '暂无'}
                </Text>
                <Text style={styles.statLabel}>首次打卡</Text>
              </View>
            </View>
          </View>
        )}

        <Text style={styles.reminder}>
          温馨提示：请每天按时打卡，连续2天未打卡将自动通知紧急联系人
        </Text>

        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>重置应用</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    marginVertical: 12,
    flexWrap: 'wrap',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  statusText: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 8,
  },
  checkinButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
  },
  checkinButtonDisabled: {
    backgroundColor: '#ccc',
  },
  checkinButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  reminder: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  resetButton: {
    padding: 15,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#999',
    fontSize: 14,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
});
