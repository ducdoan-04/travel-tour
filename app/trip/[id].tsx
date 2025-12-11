import { useLocalSearchParams, usePathname, useSegments } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import TripDetailsMobile from './[id].mobile';
import TripDetailsWeb from './[id].web';

export default function TripDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; _id?: string | string[] }>();
  const segments = useSegments();
  const pathname = usePathname();
  
  // Debug: Log raw params immediately
  useEffect(() => {
    console.log('🔍 TripDetailsScreen - Raw params:', {
      params,
      paramsId: params.id,
      paramsIdType: typeof params.id,
      paramsIdUnderscore: params._id,
      pathname,
      segments,
      windowPath: Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.pathname : 'N/A',
      windowHref: Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.href : 'N/A',
    });
  }, [params, pathname, segments]);
  
  // Helper to extract string from param (handles both string and array)
  const getParamValue = (value: string | string[] | undefined): string => {
    if (!value) return '';
    if (Array.isArray(value)) return value[0] || '';
    return String(value);
  };
  
  // Extract trip ID using useMemo to ensure it's stable
  const tripId = useMemo((): string => {
    // Extract both id and _id from params
    const paramId = getParamValue(params.id);
    const paramIdUnderscore = getParamValue(params._id);
    
    // PRIORITY 1: Try to get ID from params.id (dynamic route param) - this should work for /trip/[id]
    if (paramId && paramId.length >= 10) {
      console.log('✅ Found ID from params.id:', paramId);
      return paramId;
    }
    
    // PRIORITY 1b: Try to get ID from params._id (fallback)
    if (paramIdUnderscore && paramIdUnderscore.length >= 10) {
      console.log('✅ Found ID from params._id:', paramIdUnderscore);
      return paramIdUnderscore;
    }
    
    // PRIORITY 2: On web, try window.location (most reliable for web)
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/').filter(p => p);
      const tripIndex = pathParts.indexOf('trip');
      if (tripIndex >= 0 && tripIndex < pathParts.length - 1) {
        const candidateId = pathParts[tripIndex + 1];
        // Remove any query params or hash from the ID
        const cleanId = candidateId.split('?')[0].split('#')[0];
        if (cleanId && cleanId.length >= 10) {
          console.log('✅ Found ID from window.location.pathname:', cleanId);
          return cleanId;
        }
      }
    }
    
    // PRIORITY 3: Try to get from pathname
    if (pathname) {
      const pathParts = pathname.split('/').filter(p => p);
      const tripIndex = pathParts.indexOf('trip');
      if (tripIndex >= 0 && tripIndex < pathParts.length - 1) {
        const candidateId = pathParts[tripIndex + 1];
        const cleanId = candidateId.split('?')[0].split('#')[0];
        if (cleanId && cleanId.length >= 10) {
          console.log('✅ Found ID from pathname:', cleanId);
          return cleanId;
        }
      }
    }
    
    // PRIORITY 4: Try to get from URL segments
    if (segments.length > 0) {
      const tripSegment = segments.find(seg => 
        seg !== 'trip' && 
        seg !== '(tabs)' && 
        !seg.startsWith('(') && 
        !seg.startsWith('[') &&
        seg.length >= 10
      );
      if (tripSegment) {
        console.log('✅ Found ID from segments:', tripSegment);
        return tripSegment;
      }
    }
    
    // PRIORITY 5: Check query params as fallback (web only)
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const idFromQuery = urlParams.get('id') || urlParams.get('_id');
      if (idFromQuery && idFromQuery.length >= 10) {
        console.log('✅ Found ID from query params:', idFromQuery);
        return idFromQuery;
      }
    }
    
    // Debug: Log all available data when extraction fails
    console.log('❌ Could not extract tripId from:', {
      params: params,
      paramsId: params.id,
      paramsIdUnderscore: params._id,
      paramIdValue: paramId,
      paramIdUnderscoreValue: paramIdUnderscore,
      pathname,
      segments,
      windowPath: Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.pathname : 'N/A',
    });
    
    return '';
  }, [params.id, params._id, pathname, segments]);
  
  // Log final tripId before rendering
  console.log('🎬 TripDetailsScreen - Rendering with tripId:', tripId, 'isValid:', tripId && tripId.length >= 10);

  // Render UI khác nhau cho Web và Mobile
  if (Platform.OS === 'web') {
    return <TripDetailsWeb tripId={tripId} />;
  }

  return <TripDetailsMobile tripId={tripId} />;
}



