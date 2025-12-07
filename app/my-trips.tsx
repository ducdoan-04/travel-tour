import React from 'react';
import { Platform } from 'react-native';
import { useUser } from '@clerk/clerk-expo';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import MyTripsMobile from './my-trips.mobile';
import MyTripsWeb from './my-trips.web';

export default function MyTripsScreen() {
  const { user } = useUser();

  // Get Convex user
  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : 'skip'
  );

  // Get user trips
  const trips = useQuery(
    api.trips.getUserTrips,
    convexUser ? { userId: convexUser._id } : 'skip'
  );

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <MyTripsWeb trips={trips || []} />;
  }

  return <MyTripsMobile trips={trips || []} />;
}

