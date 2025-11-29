import { useUser } from '@clerk/clerk-expo';
import { useQuery } from 'convex/react';
import React from 'react';
import { Platform } from 'react-native';
import { api } from '@/convex/_generated/api';
import PlanningMobile from './planning.mobile';
import PlanningWeb from './planning.web';

export default function PlanningScreen() {
  const { user } = useUser();

  // Lấy user data từ Convex
  const convexUser = useQuery(api.users.getUser, 
    user ? { clerkId: user.id } : "skip"
  );

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <PlanningWeb user={user} convexUser={convexUser} />;
  }

  return <PlanningMobile user={user} convexUser={convexUser} />;
}
