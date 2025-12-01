import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import ItemDetailsMobile from './item-details.mobile';
import ItemDetailsWeb from './item-details.web';

export default function ItemDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  
  const itemId = params.id || '1';
  const itemType = (params.type || 'hotel') as 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';

  // Debug: Log params
  console.log('ItemDetails params:', { itemId, itemType, params });

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <ItemDetailsWeb itemId={itemId} itemType={itemType} />;
  }

  return <ItemDetailsMobile itemId={itemId} itemType={itemType} />;
}

