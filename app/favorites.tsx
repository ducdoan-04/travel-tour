import React from 'react';
import { Platform } from 'react-native';
import FavoritesMobile from './favorites.mobile';
import FavoritesWeb from './favorites.web';

export default function FavoritesScreen() {
  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <FavoritesWeb />;
  }

  return <FavoritesMobile />;
}

