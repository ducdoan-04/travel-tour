import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from 'convex/values';
import FavoriteItemCard from '@/components/favorites/favorite-item-card';
import CategoryTabs from '@/components/favorites/category-tabs';
import EmptyState from '@/components/trip/empty-state';

interface FavoriteItem {
  id: string;
  name: string;
  type: 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';
  location: string;
  price?: number;
  rating?: number;
  image?: string;
  description?: string;
  savedAt: string;
}

type Category = 'all' | 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';

interface FavoritesWebProps {
  favorites?: any[];
}

export default function FavoritesWeb({ favorites: convexFavorites = [] }: FavoritesWebProps) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const removeFromFavorites = useMutation(api.favorites.removeFromFavorites);

  // Transform Convex favorites to UI format
  const favorites: FavoriteItem[] = useMemo(() => {
    return convexFavorites.map((f: any) => ({
      id: f._id,
      name: f.name,
      type: f.itemType,
      location: f.location,
      price: f.price,
      rating: f.rating,
      image: f.image,
      description: f.description,
      savedAt: new Date(f.createdAt).toISOString(),
    }));
  }, [convexFavorites]);

  // Remove input focus outline on web
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.textContent = `
        input:focus, textarea:focus {
          outline: none !important;
          border-color: ${COLORS.primary} !important;
          box-shadow: 0 0 0 2px ${COLORS.primary}20 !important;
        }
      `;
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }
  }, []);

  // Filter by category
  const filteredFavorites = useMemo(() => {
    if (selectedCategory === 'all') {
      return favorites;
    }
    return favorites.filter((item) => item.type === selectedCategory);
  }, [favorites, selectedCategory]);

  // Sort by saved date (newest first)
  const sortedFavorites = useMemo(() => {
    return [...filteredFavorites].sort((a, b) => {
      return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
    });
  }, [filteredFavorites]);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
  };

  const handleRemove = async (item: FavoriteItem) => {
    Alert.alert(
      'Xóa khỏi yêu thích',
      `Bạn có chắc chắn muốn xóa "${item.name}" khỏi danh sách yêu thích?`,
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFromFavorites({ favoriteId: item.id as Id<'favorites'> });
            } catch (error: any) {
              Alert.alert('Lỗi', error.message || 'Không thể xóa khỏi yêu thích. Vui lòng thử lại.');
            }
          },
        },
      ]
    );
  };

  const handleBookNow = (item: FavoriteItem) => {
    router.push(`/booking?itemId=${item.id}&itemType=${item.type}`);
  };

  const handleAddToTrip = (item: FavoriteItem) => {
    Alert.alert('Thêm vào chuyến đi', 'Tính năng đang được phát triển');
  };

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <View style={styles.topNavContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.topNavTitle}>
            <Text style={styles.topNavTitleText}>Yêu thích</Text>
          </View>
          <View style={styles.topNavActions} />
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Yêu thích của tôi</Text>
              <Text style={styles.subtitle}>
                {sortedFavorites.length} mục yêu thích{' '}
                {filteredFavorites.length !== favorites.length &&
                  `(${favorites.length} tổng cộng)`}
              </Text>
            </View>
          </View>

          {/* Category Tabs */}
          <CategoryTabs onCategoryChange={handleCategoryChange} />

          {/* Favorites Grid */}
          {sortedFavorites.length === 0 ? (
            <EmptyState
              title="Chưa có mục yêu thích nào"
              message="Lưu các địa điểm, khách sạn hoặc dịch vụ bạn yêu thích để dễ dàng tìm lại sau"
              actionLabel="Khám phá ngay"
              onAction={() => router.push('/(tabs)/explore')}
            />
          ) : (
            <View style={styles.grid}>
              {sortedFavorites.map((item) => (
                <View key={item.id} style={styles.gridItem}>
                  <FavoriteItemCard
                    item={item}
                    onRemove={handleRemove}
                    onBookNow={handleBookNow}
                    onAddToTrip={handleAddToTrip}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topNav: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  topNavContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  backButton: {
    padding: 8,
  },
  topNavTitle: {
    flex: 1,
    alignItems: 'center',
  },
  topNavTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  topNavActions: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    width: '32%',
    minWidth: 280,
    flexGrow: 1,
  },
});

