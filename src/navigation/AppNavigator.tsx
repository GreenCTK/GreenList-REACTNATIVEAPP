import React from 'react';
import { NavigationContainer, NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

import { useAuth } from '../context/AuthContext';

// Auth Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import GoogleScreen from '../screens/auth/GoogleScreen';

// App Screens
import HomeScreen from '../screens/app/HomeScreen';
import ListsScreen from '../screens/app/ListsScreen';
import InsideListScreen from '../screens/app/InsideListScreen';
import ExploreScreen from '../screens/app/ExploreScreen';
import FriendsScreen from '../screens/app/FriendsScreen';
import AccountScreen from '../screens/app/AccountScreen';
import EditProfileScreen from '../screens/app/EditProfileScreen';
import NotificationsScreen from '../screens/app/NotificationsScreen';
import PrivacyScreen from '../screens/app/PrivacyScreen';
import SettingsScreen from '../screens/app/SettingsScreen';
import HelpScreen from '../screens/app/HelpScreen';
import CategoryScreen from '../screens/app/CategoryScreen';

// Icons
import { Compass, Home, List, UserCircle, Users } from 'lucide-react-native';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
  Google: undefined;
};

export type ExploreStackParamList = {
  ExploreMain: undefined;
  Category: { category: string };
};

export type ListsStackParamList = {
  Lists: undefined;
  InsideList: { listId: string };
};

export type AppTabParamList = {
  Explore: NavigatorScreenParams<ExploreStackParamList>;
  Home: undefined;
  ListsTab: NavigatorScreenParams<ListsStackParamList>;
  Friends: undefined;
  Account: undefined;
};

export type AccountStackParamList = {
  AccountMain: undefined;
  EditProfile: undefined;
  Notifications: undefined;
  Privacy: undefined;
  Settings: undefined;
  Help: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<AppTabParamList>();
const ListsStack = createNativeStackNavigator<ListsStackParamList>();
const AccountStack = createNativeStackNavigator<AccountStackParamList>();
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();

function ListsNavigator() {
  return (
    <ListsStack.Navigator screenOptions={{ headerShown: false }}>
      <ListsStack.Screen name="Lists" component={ListsScreen} />
      <ListsStack.Screen name="InsideList" component={InsideListScreen} />
    </ListsStack.Navigator>
  );
}

function AccountNavigator() {
  return (
    <AccountStack.Navigator screenOptions={{ headerShown: false }}>
      <AccountStack.Screen name="AccountMain" component={AccountScreen} />
      <AccountStack.Screen name="EditProfile" component={EditProfileScreen} />
      <AccountStack.Screen name="Notifications" component={NotificationsScreen} />
      <AccountStack.Screen name="Privacy" component={PrivacyScreen} />
      <AccountStack.Screen name="Settings" component={SettingsScreen} />
      <AccountStack.Screen name="Help" component={HelpScreen} />
    </AccountStack.Navigator>
  );
}

function ExploreNavigator() {
  return (
    <ExploreStack.Navigator screenOptions={{ headerShown: false }}>
      <ExploreStack.Screen name="ExploreMain" component={ExploreScreen} />
      <ExploreStack.Screen name="Category" component={CategoryScreen} />
    </ExploreStack.Navigator>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#2D5016',
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tab.Screen
        name="Explore"
        component={ExploreNavigator}
        options={{ tabBarIcon: ({ color }) => <Compass color={color} size={24} /> }}
      />
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color }) => <Home color={color} size={24} /> }}
      />
      <Tab.Screen
        name="ListsTab"
        component={ListsNavigator}
        options={{ title: 'Lists', tabBarIcon: ({ color }) => <List color={color} size={24} /> }}
      />
      <Tab.Screen
        name="Friends"
        component={FriendsScreen}
        options={{ tabBarIcon: ({ color }) => <Users color={color} size={24} /> }}
      />
      <Tab.Screen
        name="Account"
        component={AccountNavigator}
        options={{ tabBarIcon: ({ color }) => <UserCircle color={color} size={24} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2D5016" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <AppTabs />
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Signup" component={SignupScreen} />
          <AuthStack.Screen name="Google" component={GoogleScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F0',
  },
});
