import { COLORS, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';

interface RecommendationCardProps {
  id: string;
  name: string;
  type: 'hotel' | 'attraction' | 'restaurant' | 'flight';
  location: string;
  price?: number;
  rating?: number;
  image?: string;
  description?: string;
  onPress?: () => void;
  onAddToTrip?: () => void;
  onBook?: () => void;
}

export default function RecommendationCard({
  name,
  type,
  location,
  price,
  rating,
  image,
  description,
  onPress,
  onAddToTrip,
  onBook,
}: RecommendationCardProps) {
  const getTypeIcon = () => {
    switch (type) {
      case 'hotel':
        return '🏨';
      case 'attraction':
        return '🏛️';
      case 'restaurant':
        return '🍽️';
      case 'flight':
        return '✈️';
      default:
        return '📍';
    }
  };

  const formatPrice = (amount?: number) => {
    if (!amount) return 'Liên hệ';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {image ? (
        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderIcon}>{getTypeIcon()}</Text>
        </View>
      )}
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          {rating && (
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color="#FFB800" />
              <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        <View style={styles.location}>
          <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.locationText} numberOfLines={1}>
            {location}
          </Text>
        </View>

        {description && (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        )}

        {price && (
          <Text style={styles.price}>{formatPrice(price)}</Text>
        )}

        <View style={styles.actions}>
          {onAddToTrip && (
            <TouchableOpacity
              style={[styles.actionButton, styles.addButton]}
              onPress={onAddToTrip}
            >
              <Ionicons name="add-circle-outline" size={16} color={COLORS.primary} />
              <Text style={styles.addButtonText}>Thêm vào chuyến đi</Text>
            </TouchableOpacity>
          )}
          {onBook && (
            <TouchableOpacity
              style={[styles.actionButton, styles.bookButton]}
              onPress={onBook}
            >
              <Text style={styles.bookButtonText}>Đặt ngay</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    ...Platform.select({
      web: {
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        ':hover': {
          ...SHADOWS.lg,
          transform: 'translateY(-4px)',
          borderColor: COLORS.primaryLight,
        },
      },
    }),
  },
  image: {
    width: '100%',
    height: 180,
  },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
    lineHeight: 18,
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    backgroundColor: COLORS.surfaceLight,
    flexDirection: 'row',
    gap: 4,
  },
  addButtonText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  bookButton: {
    backgroundColor: COLORS.primary,
  },
  bookButtonText: {
    fontSize: 13,
    color: COLORS.white,
    fontWeight: '600',
  },
});

