import { api } from '@/convex/_generated/api';
import { useUser } from '@clerk/clerk-expo';
import { useQuery } from 'convex/react';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import FavoritesMobile from './favorites.mobile';
import FavoritesWeb from './favorites.web';

export default function FavoritesScreen() {
  const { user } = useUser();

  // Get Convex user
  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : 'skip'
  );

  // Determine if we should query favorites
  const shouldQueryFavorites = convexUser && convexUser._id;
  const favoritesQueryArgs = shouldQueryFavorites ? { userId: convexUser._id } : 'skip';

  // Get user favorites
  const favorites = useQuery(
    api.favorites.getUserFavorites,
    favoritesQueryArgs
  );

  // Debug logging
  useEffect(() => {
    console.log('🔍 FavoritesScreen - State:', {
      hasUser: !!user,
      userId: user?.id,
      userEmail: user?.emailAddresses?.[0]?.emailAddress,
      hasConvexUser: !!convexUser,
      convexUserId: convexUser?._id,
      convexUserEmail: convexUser?.email,
      convexUserUndefined: convexUser === undefined,
      convexUserNull: convexUser === null,
      shouldQueryFavorites,
      favoritesQueryArgs,
      favoritesQueryStatus: shouldQueryFavorites ? 'querying' : 'skipped',
      favoritesIsUndefined: favorites === undefined,
      favoritesIsNull: favorites === null,
      favoritesIsArray: Array.isArray(favorites),
      favoritesCount: favorites?.length || 0,
      favorites: favorites,
    });
    
    // Log raw favorites data
    if (favorites) {
      console.log('📦 FavoritesScreen - Raw favorites data:', JSON.stringify(favorites, null, 2));
    }
  }, [user, convexUser, favorites, shouldQueryFavorites, favoritesQueryArgs]);

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <FavoritesWeb favorites={favorites || []} />;
  }

  return <FavoritesMobile favorites={favorites || []} />;
}

