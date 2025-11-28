import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform, Dimensions } from 'react-native';

const isWeb = Platform.OS === 'web';
const maxWidth = 600;

interface SearchResult {
  id: string;
  name: string;
  type: 'destination' | 'hotel' | 'attraction' | 'restaurant';
  location: string;
  price?: number;
  rating: number;
  image: string;
  description: string;
}

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    budget: '',
    duration: '',
    interests: [] as string[],
  });
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const popularDestinations = [
    { name: "Đà Nẵng", type: "destination", image: "🏖️" },
    { name: "Phú Quốc", type: "destination", image: "🏝️" },
    { name: "Hạ Long", type: "destination", image: "⛵" },
    { name: "Hội An", type: "destination", image: "🏮" },
    { name: "Sapa", type: "destination", image: "🏔️" },
    { name: "Nha Trang", type: "destination", image: "🌊" },
  ];

  const interestOptions = [
    { id: 'beach', name: 'Biển', icon: '🏖️' },
    { id: 'culture', name: 'Văn hóa', icon: '🏛️' },
    { id: 'adventure', name: 'Phiêu lưu', icon: '🧗' },
    { id: 'food', name: 'Ẩm thực', icon: '🍜' },
    { id: 'nature', name: 'Thiên nhiên', icon: '🌿' },
    { id: 'city', name: 'Thành phố', icon: '🏙️' },
  ];

  // TODO: Implement budget and duration filters
  // const budgetOptions = [
  //   { value: 'under-2m', label: 'Dưới 2 triệu' },
  //   { value: '2m-5m', label: '2-5 triệu' },
  //   { value: '5m-10m', label: '5-10 triệu' },
  //   { value: 'over-10m', label: 'Trên 10 triệu' },
  // ];

  // const durationOptions = [
  //   { value: '1-2', label: '1-2 ngày' },
  //   { value: '3-4', label: '3-4 ngày' },
  //   { value: '5-7', label: '5-7 ngày' },
  //   { value: 'over-7', label: 'Trên 7 ngày' },
  // ];

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    // Simulate API call
    setTimeout(() => {
      const mockResults: SearchResult[] = [
        {
          id: '1',
          name: 'Khách sạn InterContinental Đà Nẵng',
          type: 'hotel',
          location: 'Đà Nẵng',
          price: 2500000,
          rating: 4.5,
          image: '🏨',
          description: 'Khách sạn 5 sao với view biển tuyệt đẹp'
        },
        {
          id: '2',
          name: 'Bà Nà Hills',
          type: 'attraction',
          location: 'Đà Nẵng',
          price: 800000,
          rating: 4.8,
          image: '🏰',
          description: 'Khu du lịch trên núi với cầu Vàng nổi tiếng'
        },
        {
          id: '3',
          name: 'Nhà hàng Hải Sản Mỹ Khê',
          type: 'restaurant',
          location: 'Đà Nẵng',
          price: 500000,
          rating: 4.3,
          image: '🦐',
          description: 'Hải sản tươi ngon với view biển'
        },
      ];
      setSearchResults(mockResults);
      setIsSearching(false);
    }, 1000);
  };

  const toggleInterest = (interestId: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      interests: prev.interests.includes(interestId)
        ? prev.interests.filter(id => id !== interestId)
        : [...prev.interests, interestId]
    }));
  };

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity style={styles.resultCard}>
      <View style={styles.resultImage}>
        <Text style={styles.resultEmoji}>{item.image}</Text>
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultName}>{item.name}</Text>
        <Text style={styles.resultLocation}>{item.location}</Text>
        <Text style={styles.resultDescription}>{item.description}</Text>
        <View style={styles.resultFooter}>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
          {item.price && (
            <Text style={styles.price}>
              {item.price.toLocaleString('vi-VN')} VND
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Khám phá</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm điểm đến, khách sạn, nhà hàng..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer}>
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Sở thích</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {interestOptions.map((interest) => (
              <TouchableOpacity
                key={interest.id}
                style={[
                  styles.filterChip,
                  selectedFilters.interests.includes(interest.id) && styles.filterChipActive
                ]}
                onPress={() => toggleInterest(interest.id)}
              >
                <Text style={styles.filterEmoji}>{interest.icon}</Text>
                <Text style={[
                  styles.filterText,
                  selectedFilters.interests.includes(interest.id) && styles.filterTextActive
                ]}>
                  {interest.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Popular Destinations */}
      {!searchQuery && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Điểm đến phổ biến</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularDestinations.map((destination, index) => (
              <TouchableOpacity key={index} style={styles.destinationCard}>
                <Text style={styles.destinationEmoji}>{destination.image}</Text>
                <Text style={styles.destinationName}>{destination.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Search Results */}
      {searchQuery && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isSearching ? 'Đang tìm kiếm...' : `Kết quả cho "${searchQuery}"`}
          </Text>
          {isSearching ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Đang tìm kiếm...</Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
    ...(isWeb && {
      alignItems: 'center',
    }),
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    ...(isWeb && {
      width: '100%',
      maxWidth: maxWidth,
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  filterButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    color: COLORS.text,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersContainer: {
    marginBottom: 20,
  },
  filterSection: {
    paddingHorizontal: 20,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  destinationCard: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  destinationEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  destinationName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resultEmoji: {
    fontSize: 24,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  resultLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  resultDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});
