import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import TripDetailsMobile from './[id].mobile';
import TripDetailsWeb from './[id].web';

export default function TripDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const tripId = params.id || '';

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <TripDetailsWeb tripId={tripId} />;
  }

  return <TripDetailsMobile tripId={tripId} />;
}



