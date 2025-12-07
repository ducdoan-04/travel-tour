import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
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

interface FavoritesMobileProps {
  favorites?: any[];
}

export default function FavoritesMobile({ favorites: convexFavorites = [] }: FavoritesMobileProps) {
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Yêu thích</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Category Tabs */}
          <CategoryTabs onCategoryChange={handleCategoryChange} />

          {/* Favorites List */}
          {sortedFavorites.length === 0 ? (
            <EmptyState
              title="Chưa có mục yêu thích nào"
              message="Lưu các địa điểm, khách sạn hoặc dịch vụ bạn yêu thích để dễ dàng tìm lại sau"
              actionLabel="Khám phá ngay"
              onAction={() => router.push('/(tabs)/explore')}
            />
          ) : (
            <View style={styles.list}>
              {sortedFavorites.map((item) => (
                <FavoriteItemCard
                  key={item.id}
                  item={item}
                  onRemove={handleRemove}
                  onBookNow={handleBookNow}
                  onAddToTrip={handleAddToTrip}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
  },
  backButton: {
    width: 40,
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  list: {
    gap: 16,
  },
});

