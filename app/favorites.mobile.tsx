import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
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

// Mock favorites data (same as web)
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

export default function FavoritesMobile() {
  const router = useRouter();
  const [favorites] = useState<FavoriteItem[]>(getMockFavorites());
  const [filteredFavorites, setFilteredFavorites] = useState<FavoriteItem[]>(favorites);
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');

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

