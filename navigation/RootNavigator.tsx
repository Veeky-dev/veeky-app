/**
 * ./navigation/RootNavigator.tsx
 * 
 * High-level navigation configuration for the Veeky app.
 *
 * Structure:
 *  - Root stack (Stack.Navigator)
 *      - Login       → First screen for unauthenticated users
 *      - MainTabs    → The main app experience (bottom tab navigator)
 *      - Influencer  → A dedicated screen for a specific influencer
 *
 *  - MainTabs (Tab.Navigator)
 *      - Home        → Main video feed screen
 *      - AddVideo    → Screen for adding/uploading a new video
 *      - Profile     → Nested stack for all profile-related screens
 *
 *  - ProfileNavigator (ProfileStack.Navigator)
 *      - ProfileMain → Profile main screen
 *      - Orders      → User orders/reservations history
 *      - Saves       → Saved videos/trips
 *      - Liked       → Liked videos/trips
 *      - Settings    → User settings
 *
 * Notes:
 *  - Uses React Navigation (native stack + bottom tabs).
 *  - Uses Expo Haptics to give a small vibration when switching tabs.
 *  - Icon mapping for tabs is done based on the route name (Home/AddVideo/Profile).
 */

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { haptics } from '../utils/haptics';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import HomeFeedScreen from '../screens/HomeFeedScreen';
import ProfileScreen from '../screens/ProfileScreen';
import InfluencerScreen from '../screens/InfluencerScreen';
import SavesScreen from '../screens/SavesScreen';
import LikedScreen from '../screens/LikedScreen';
import OrdersScreen from '../screens/OrdersScreen';
import MessagesScreen from '../screens/MessagesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddVideoScreen from '../screens/AddVideoScreen';
import SearchScreen from '../screens/SearchScreen';

/**
 * Type definitions for the stack that holds all profile-related screens.
 * This is used for type-safe navigation within the Profile stack.
 */
export type ProfileStackParamList = {
  ProfileMain: undefined;
  Saves: undefined;
  Liked: undefined;
  Orders: undefined;
  Messages: undefined;
  Settings: undefined;
};

/**
 * Type definitions for the root navigation stack.
 * - Login: authentication screen
 * - MainTabs: bottom tab navigator (optional param: videoId to open a specific video)
 * - Influencer: screen for a single influencer (requires influencerId)
 */
export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  MainTabs: NavigatorScreenParams<MainTabsParamList> | undefined;
  Influencer: { influencerId: string };

  Search: { query?: string; mode?: 'all' | 'tags' | 'location' | 'influencer' | 'title' } | undefined;
};

/**
 * Type definitions for the bottom tab navigator (main app navigation).
 * - Home: video feed (optional videoId to jump to a specific video)
 * - AddVideo: screen to upload a video
 * - Profile: nested profile stack
 */
type MainTabsParamList = {
  Home: { videoId?: string } | undefined;
  AddVideo: undefined;
  Profile: undefined;
};

// Create typed navigators for root, tabs, and profile
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabsParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

/**
 * Nested navigator for all profile-related screens.
 * This allows the Profile tab to have its own internal stack.
 */
function ProfileNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      {/* Main profile view */}
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
      {/* Orders / reservations history */}
      <ProfileStack.Screen name="Orders" component={OrdersScreen} />
      {/* Messages with trip creators (empty state for now) */}
      <ProfileStack.Screen name="Messages" component={MessagesScreen} />
      {/* Saved videos / trips */}
      <ProfileStack.Screen name="Saves" component={SavesScreen} />
      {/* Liked videos / trips */}
      <ProfileStack.Screen name="Liked" component={LikedScreen} />
      {/* Profile settings */}
      <ProfileStack.Screen name="Settings" component={SettingsScreen} />
    </ProfileStack.Navigator>
  );
}

/**
 * Bottom tab navigator for the main part of the app.
 * Contains:
 *  - Home feed
 *  - AddVideo
 *  - Profile stack
 *
 * Also sets up:
 *  - Tab bar styles (dark theme)
 *  - Icons for each tab
 *  - Haptic feedback on tab press
 */
function MainTabs() {
  return (
    <Tab.Navigator
      // `id={undefined}` is used to avoid conflicting navigator IDs
      id={undefined}
      screenOptions={({ route }) => ({
        headerShown: false, // We manage headers manually per screen if needed
        tabBarStyle: {
          backgroundColor: 'black',
          borderTopColor: '#222',
        },
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#888',
        tabBarIcon: ({ color, size }) => {
          // Determine the icon based on the current route name
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          if (route.name === 'Home') iconName = 'home-outline';
          else if (route.name === 'AddVideo') iconName = 'add-circle-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
      // Listener for tab presses: triggers a light haptic feedback
      screenListeners={{
        tabPress: () => {
          haptics.light();
        },
      }}
    >
      {/* Main video feed tab */}
      <Tab.Screen name="Home" component={HomeFeedScreen} options={{ tabBarLabel: 'בית' }} />
      {/* Add new video tab */}
      <Tab.Screen name="AddVideo" component={AddVideoScreen} options={{ tabBarLabel: 'העלאה' }} />
      {/* Profile (with nested stack) tab */}
      <Tab.Screen name="Profile" component={ProfileNavigator} options={{ tabBarLabel: 'פרופיל' }} />
    </Tab.Navigator>
  );
}

/**
 * RootNavigator:
 * This is the top-level navigator used by the app.
 * It decides if the user sees the Login screen or the main app (tabs),
 * and also includes routes that sit "above" the tabs such as Influencer.
 */
export default function RootNavigator() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    // Fallback: if onAuthStateChange doesn't fire, default to logged out
    const timeout = setTimeout(() => setIsLoggedIn((prev) => prev === null ? false : prev), 2000);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      clearTimeout(timeout);
      // Don't auto-login after signup until email is confirmed
      if (event === 'SIGNED_IN' && session?.user?.email_confirmed_at === null) return;
      setIsLoggedIn(!!session);
    });

    return () => { subscription.unsubscribe(); clearTimeout(timeout); };
  }, []);

  if (isLoggedIn === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#00D5FF" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      id={undefined}
      screenOptions={{ headerShown: false }}
    >
      {!isLoggedIn ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen name="Influencer" component={InfluencerScreen} />
        </>
      )}
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}
