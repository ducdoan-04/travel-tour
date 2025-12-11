import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import ItemDetailsMobile from './item-details.mobile';
import ItemDetailsWeb from './item-details.web';

export default function ItemDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  
  // Validate và normalize params
  const itemId = params.id?.trim() || '';
  const itemType = (params.type?.trim() || 'hotel') as 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';

  // Debug: Log params
  console.log('ItemDetails params:', { itemId, itemType, params });

  // Nếu không có itemId hợp lệ, không render component
  if (!itemId) {
    console.warn('ItemDetails: Missing itemId, skipping render');
    return null;
  }

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <ItemDetailsWeb itemId={itemId} itemType={itemType} />;
  }

  return <ItemDetailsMobile itemId={itemId} itemType={itemType} />;
}

