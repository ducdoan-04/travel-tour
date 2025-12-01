import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface BookingCTAProps {
  itemId: string;
  itemType: 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';
  price: number;
  currency?: string;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  onBook?: () => void;
}

export default function BookingCTA({
  itemId,
  itemType,
  price,
  currency = 'VND',
  isFavorite = false,
  onFavoriteToggle,
  onBook,
}: BookingCTAProps) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(isFavorite);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const handleFavorite = () => {
    setFavorite(!favorite);
    onFavoriteToggle?.();
  };

  const handleBook = () => {
    if (onBook) {
      onBook();
    } else {
      router.push(`/booking?itemId=${itemId}&type=${itemType}`);
    }
  };

  const handleShare = () => {
    // Mock share functionality
    Alert.alert('Chia sẻ', 'Link đã được sao chép vào clipboard!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.priceContainer}>
        <Text style={styles.priceLabel}>Giá từ</Text>
        <Text style={styles.price}>{formatPrice(price)}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.favoriteButton]}
          onPress={handleFavorite}
        >
          <Ionicons
            name={favorite ? 'heart' : 'heart-outline'}
            size={20}
            color={favorite ? '#FF6B6B' : COLORS.text}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.shareButton]}
          onPress={handleShare}
        >
          <Ionicons name="share-outline" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.bookButton]}
          onPress={handleBook}
        >
          <Text style={styles.bookButtonText}>Đặt ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
    padding: 16,
    position: 'sticky',
    bottom: 0,
    zIndex: 100,
  },
  priceContainer: {
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButton: {
    backgroundColor: COLORS.surfaceLight,
    width: 50,
  },
  shareButton: {
    backgroundColor: COLORS.surfaceLight,
    width: 50,
  },
  bookButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});

