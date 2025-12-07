import { COLORS } from '@/constants/theme';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { 
  FlatList, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';

interface ExploreMobileProps {
  user: User | null | undefined;
  convexUser: any;
}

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

export default function ExploreMobile({ user, convexUser }: ExploreMobileProps) {
  const router = useRouter();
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

  // Convex actions
  const searchAttractions = useAction(api.api.searchAttractions);
  const searchRestaurants = useAction(api.api.searchRestaurants);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const allResults: SearchResult[] = [];

      // Search attractions using Foursquare API
      try {
        const attractionsResult = await searchAttractions({
          location: searchQuery,
        });
        const attractions = attractionsResult.results || [];
        attractions.forEach((attraction: any) => {
          allResults.push({
            id: attraction.id,
            name: attraction.name,
            type: 'attraction',
            location: attraction.location,
            price: attraction.price || 0,
            rating: attraction.rating || 0,
            image: '🏰', // Default emoji for attractions
            description: attraction.description || '',
          });
        });
      } catch (error) {
        console.error('Error searching attractions:', error);
      }

      // Search restaurants using Foursquare API
      try {
        const restaurantsResult = await searchRestaurants({
          location: searchQuery,
        });
        const restaurants = restaurantsResult.results || [];
        restaurants.forEach((restaurant: any) => {
          allResults.push({
            id: restaurant.id,
            name: restaurant.name,
            type: 'restaurant',
            location: restaurant.location,
            price: restaurant.price || 0,
            rating: restaurant.rating || 0,
            image: '🦐', // Default emoji for restaurants
            description: restaurant.description || '',
          });
        });
      } catch (error) {
        console.error('Error searching restaurants:', error);
      }

      setSearchResults(allResults);
    } catch (error) {
      console.error('Error searching:', error);
      // Fallback to empty results
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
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
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Khám phá</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => router.push('/(tabs)/ai-chat')}
          >
            <Ionicons name="sparkles" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="options-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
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
        <TouchableOpacity 
          style={styles.searchButton} 
          onPress={handleSearch}
          disabled={isSearching}
        >
          {isSearching ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          )}
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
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

      {/* Popular Destinations */}
      {!searchQuery && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Điểm đến phổ biến</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularDestinations.map((destination, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.destinationCard}
                onPress={() => {
                  setSearchQuery(destination.name);
                  handleSearch();
                }}
              >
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
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Đang tìm kiếm...</Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={64} color={COLORS.textSecondary} />
                  <Text style={styles.emptyText}>Không tìm thấy kết quả</Text>
                </View>
              }
            />
          )}
        </View>
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    padding: 8,
  },
  filterButton: {
    padding: 8,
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
    paddingVertical: 14,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersContainer: {
    marginBottom: 24,
  },
  filtersContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterEmoji: {
    fontSize: 18,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  destinationCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  destinationEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  destinationName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resultEmoji: {
    fontSize: 28,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  resultLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  resultDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
    lineHeight: 18,
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});

