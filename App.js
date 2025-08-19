// App.js
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ItemDetailsScreen from './src/screens/ItemDetailsScreen';
import CreateItemScreen from './src/screens/CreateItemScreen';
import MyItemsScreen from './src/screens/MyItemsScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SearchScreen from './src/screens/SearchScreen';

// Admin screens
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';
import UsersScreen from './src/screens/admin/UsersScreen';
import AdminItemsScreen from './src/screens/admin/AdminItemsScreen';
import CategoriesScreen from './src/screens/admin/CategoriesScreen';
import AdminMessagesScreen from './src/screens/admin/AdminMessagesScreen';
import AdminNotificationsScreen from './src/screens/admin/AdminNotificationsScreen';
import CustomDrawer from './src/components/admin/CustomDrawer';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="My Items" component={MyItemsScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AdminStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <Stack.Screen name="AdminUsers" component={UsersScreen} />
      <Stack.Screen name="AdminItems" component={AdminItemsScreen} />
      <Stack.Screen name="AdminCategories" component={CategoriesScreen} />
      <Stack.Screen name="AdminMessages" component={AdminMessagesScreen} />
      <Stack.Screen name="AdminNotifications" component={AdminNotificationsScreen} />
    </Stack.Navigator>
  );
}

function AdminDrawer() {
  const { user, logout } = useAuth();
  
  return (
    <Drawer.Navigator
      drawerContent={(props) => (
        <CustomDrawer {...props} user={user} onLogout={logout} />
      )}
      screenOptions={{
        headerStyle: { backgroundColor: '#007AFF' },
        headerTintColor: 'white',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Drawer.Screen 
        name="AdminMain" 
        component={AdminStack} 
        options={{ title: 'Admin Dashboard' }}
      />
    </Drawer.Navigator>
  );
}

function AppNavigator() {
  const { user } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          user.role === 'admin' ? (
            // Admin user - show admin dashboard
            <Stack.Screen 
              name="Admin" 
              component={AdminDrawer} 
              options={{ headerShown: false }} 
            />
          ) : (
            // Regular user - show regular app
            <>
              <Stack.Screen 
                name="MainTabs" 
                component={MainTabs} 
                options={{ headerShown: false }} 
              />
              <Stack.Screen name="ItemDetails" component={ItemDetailsScreen} />
              <Stack.Screen name="CreateItem" component={CreateItemScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
            </>
          )
        ) : (
          // No user - show auth screens
          <Stack.Screen 
            name="Auth" 
            component={AuthStack} 
            options={{ headerShown: false }} 
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}