import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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

// Mock favorites data
const getMockFavorites = (): FavoriteItem[] => {
  return [
    {
      id: 'fav-1',
      name: 'InterContinental Đà Nẵng',
      type: 'hotel',
      location: 'Đà Nẵng, Việt Nam',
      price: 2500000,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      description: 'Khách sạn 5 sao với view biển tuyệt đẹp',
      savedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: 'fav-2',
      name: 'Bà Nà Hills',
      type: 'attraction',
      location: 'Bà Nà Hills, Đà Nẵng',
      price: 800000,
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
      description: 'Khu du lịch nổi tiếng với cáp treo và Cầu Vàng',
      savedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'fav-3',
      name: 'Nhà hàng La Maison 1888',
      type: 'restaurant',
      location: 'InterContinental Đà Nẵng',
      price: 500000,
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
      description: 'Nhà hàng Pháp sang trọng với view biển',
      savedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
    {
      id: 'fav-4',
      name: 'Vé máy bay VietJet Air',
      type: 'flight',
      location: 'Hà Nội - Đà Nẵng',
      price: 1200000,
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800',
      savedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'fav-5',
      name: 'Khách sạn Grand Plaza Hà Nội',
      type: 'hotel',
      location: 'Hà Nội, Việt Nam',
      price: 1500000,
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      description: 'Khách sạn 4 sao tại trung tâm Hà Nội',
      savedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      id: 'fav-6',
      name: 'Chùa Một Cột',
      type: 'attraction',
      location: 'Hà Nội, Việt Nam',
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
      description: 'Di tích lịch sử nổi tiếng của Hà Nội',
      savedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: 'fav-7',
      name: 'Taxi sân bay',
      type: 'transport',
      location: 'Sân bay Đà Nẵng',
      price: 200000,
      savedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
  ];
};

export default function FavoritesWeb() {
  const router = useRouter();
  const [favorites] = useState<FavoriteItem[]>(getMockFavorites());
  const [filteredFavorites, setFilteredFavorites] = useState<FavoriteItem[]>(favorites);
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');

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
  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    if (category === 'all') {
      setFilteredFavorites(favorites);
    } else {
      setFilteredFavorites(favorites.filter((item) => item.type === category));
    }
  };

  // Sort by saved date (newest first)
  const sortedFavorites = useMemo(() => {
    return [...filteredFavorites].sort((a, b) => {
      return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
    });
  }, [filteredFavorites]);

  const handleRemove = (item: FavoriteItem) => {
    Alert.alert(
      'Xóa khỏi yêu thích',
      `Bạn có chắc chắn muốn xóa "${item.name}" khỏi danh sách yêu thích?`,
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            setFilteredFavorites((prev) => prev.filter((f) => f.id !== item.id));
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

