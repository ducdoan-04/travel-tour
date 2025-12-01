import { Tabs, Redirect } from 'expo-router';
import React from 'react';
import { useAuth } from '@clerk/clerk-expo';
import { Platform, StyleSheet } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { COLORS } from '@/constants/theme';

export default function TabLayout() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: Platform.OS === 'web' ? styles.tabBarWeb : styles.tabBarMobile,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarShowLabel: Platform.OS !== 'web',
      }}
      initialRouteName="index">
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
          tabBarStyle: Platform.OS === 'web' ? { display: 'none' } : undefined,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
          tabBarStyle: Platform.OS === 'web' ? { display: 'none' } : undefined,
        }}
      />
      <Tabs.Screen
        name="planning"
        options={{
          title: 'Planning',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="calendar" color={color} />,
          tabBarStyle: Platform.OS === 'web' ? { display: 'none' } : undefined,
        }}
      />
      <Tabs.Screen
        name="ai-chat"
        options={{
          title: 'Travel Assistant',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="sparkles" color={color} />,
          tabBarStyle: Platform.OS === 'web' ? { display: 'none' } : undefined,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
          tabBarStyle: Platform.OS === 'web' ? { display: 'none' } : undefined,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWeb: {
    display: 'none', // Ẩn hoàn toàn trên web
  },
  tabBarMobile: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.surfaceLight,
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
});
