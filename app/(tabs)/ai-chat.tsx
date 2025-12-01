import { useUser } from '@clerk/clerk-expo';
import { useQuery } from 'convex/react';
import React from 'react';
import { Platform } from 'react-native';
import { api } from '@/convex/_generated/api';
import AIChatMobile from './ai-chat.mobile';
import AIChatWeb from './ai-chat.web';

export default function AIChatScreen() {
  const { user } = useUser();

  // Lấy user data từ Convex
  const convexUser = useQuery(api.users.getUser, 
    user ? { clerkId: user.id } : "skip"
  );

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <AIChatWeb user={user} convexUser={convexUser} />;
  }

  return <AIChatMobile user={user} convexUser={convexUser} />;
}

