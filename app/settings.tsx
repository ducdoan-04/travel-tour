import React from 'react';
import { Platform } from 'react-native';
import SettingsMobile from './settings.mobile';
import SettingsWeb from './settings.web';

export default function SettingsScreen() {
  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <SettingsWeb />;
  }

  return <SettingsMobile />;
}

