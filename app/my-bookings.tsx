import React from 'react';
import { Platform } from 'react-native';
import MyBookingsMobile from './my-bookings.mobile';
import MyBookingsWeb from './my-bookings.web';

export default function MyBookingsScreen() {
  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <MyBookingsWeb />;
  }

  return <MyBookingsMobile />;
}

