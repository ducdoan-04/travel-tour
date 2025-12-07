import React from 'react';
import { Platform } from 'react-native';
import { useUser } from '@clerk/clerk-expo';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import FavoritesMobile from './favorites.mobile';
import FavoritesWeb from './favorites.web';

export default function FavoritesScreen() {
  const { user } = useUser();

  // Get Convex user
  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : 'skip'
  );

  // Get user favorites
  const favorites = useQuery(
    api.favorites.getUserFavorites,
    convexUser ? { userId: convexUser._id } : 'skip'
  );

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <FavoritesWeb favorites={favorites || []} />;
  }

  return <FavoritesMobile favorites={favorites || []} />;
}

