import React from 'react';
import { Platform } from 'react-native';
import MyTripsMobile from './my-trips.mobile';
import MyTripsWeb from './my-trips.web';

export default function MyTripsScreen() {
  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <MyTripsWeb />;
  }

  return <MyTripsMobile />;
}

