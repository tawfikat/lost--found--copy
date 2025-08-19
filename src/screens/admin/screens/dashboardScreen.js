// src/screens/DashboardScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { apiService } from '../services/apiService';

const StatCard = ({ title, value, icon, color, onPress }) => (
  <TouchableOpacity onPress={onPress} style={[styles.statCard, { borderLeftColor: color }]}>
    <View style={styles.statContent}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
    <View style={[styles.statIcon, { backgroundColor: color }]}>
      <Icon name={icon} size={24} color="white" />
    </View>
  </TouchableOpacity>
);

const DashboardScreen = ({ navigation }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalItems: 0,
    lostItems: 0,
    foundItems: 0,
    totalMessages: 0,
    unreadMessages: 0,
    totalNotifications: 0,
  });
  const [recentItems, setRecentItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setRefreshing(true);
    try {
      // In a real app, you would have an API endpoint for dashboard stats
      const users = await apiService.getItems({ limit: 1000 });
      const items = await apiService.getItems({ limit: 1000 });
      const messages = await apiService.getInboxMessages({ limit: 1000 });
      
      // This is a simplified approach - you should create proper dashboard endpoints
      const lostItems = items.filter(item => item.type === 'lost');
      const foundItems = items.filter(item => item.type === 'found');
      const unreadMessages = messages.filter(msg => !msg.is_read);
      
      setStats({
        totalUsers: users.length,
        totalItems: items.length,
        lostItems: lostItems.length,
        foundItems: foundItems.length,
        totalMessages: messages.length,
        unreadMessages: unreadMessages.length,
        totalNotifications: 0, // You would fetch this from your API
      });
      
      // Get recent items
      const recent = items.slice(0, 5);
      setRecentItems(recent);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    loadDashboardData();
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Text style={styles.title}>Dashboard Overview</Text>
      
      <View style={styles.statsContainer}>
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon="people"
          color="#4CAF50"
          onPress={() => navigation.navigate('Users')}
        />
        <StatCard
          title="Total Items"
          value={stats.totalItems}
          icon="category"
          color="#2196F3"
          onPress={() => navigation.navigate('Items')}
        />
      </View>
      
      <View style={styles.statsContainer}>
        <StatCard
          title="Lost Items"
          value={stats.lostItems}
          icon="lost-and-found"
          color="#FF9800"
          onPress={() => navigation.navigate('Items', { filter: 'lost' })}
        />
        <StatCard
          title="Found Items"
          value={stats.foundItems}
          icon="check-circle"
          color="#009688"
          onPress={() => navigation.navigate('Items', { filter: 'found' })}
        />
      </View>
      
      <View style={styles.statsContainer}>
        <StatCard
          title="Messages"
          value={stats.totalMessages}
          icon="message"
          color="#9C27B0"
          onPress={() => navigation.navigate('Messages')}
        />
        <StatCard
          title="Unread Messages"
          value={stats.unreadMessages}
          icon="mark-email-unread"
          color="#E91E63"
          onPress={() => navigation.navigate('Messages', { filter: 'unread' })}
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Items</Text>
        {recentItems.map(item => (
          <View key={item.id} style={styles.recentItem}>
            <Icon 
              name={item.type === 'lost' ? 'lost-and-found' : 'found'} 
              size={20} 
              color={item.type === 'lost' ? '#FF9800' : '#4CAF50'} 
            />
            <View style={styles.recentItemInfo}>
              <Text style={styles.recentItemTitle}>{item.title}</Text>
              <Text style={styles.recentItemDesc} numberOfLines={1}>
                {item.description}
              </Text>
            </View>
            <Text style={styles.recentItemDate}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>
        ))}
        
        {recentItems.length === 0 && (
          <Text style={styles.noData}>No recent items</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: '#666',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recentItemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  recentItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  recentItemDesc: {
    fontSize: 14,
    color: '#666',
  },
  recentItemDate: {
    fontSize: 12,
    color: '#999',
  },
  noData: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    padding: 20,
  },
});

export default DashboardScreen;