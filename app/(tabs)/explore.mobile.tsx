import { COLORS } from '@/constants/theme';
import { api } from '@/convex/_generated/api';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useAction } from 'convex/react';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface ExploreMobileProps {
  user: User | null | undefined;
  convexUser: any;
}

interface SearchResult {
  id: string;
  name: string;
  type: 'destination' | 'hotel' | 'attraction' | 'restaurant' | 'flight' | 'transport';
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
    { name: "Đà Nẵng", type: "destination", image: "🏖️", categories: ["beach", "city"] },
    { name: "Phú Quốc", type: "destination", image: "🏝️", categories: ["beach", "nature"] },
    { name: "Hạ Long", type: "destination", image: "⛵", categories: ["nature", "adventure"] },
    { name: "Hội An", type: "destination", image: "🏮", categories: ["culture", "city"] },
    { name: "Sapa", type: "destination", image: "🏔️", categories: ["nature", "adventure"] },
    { name: "Nha Trang", type: "destination", image: "🌊", categories: ["beach", "city"] },
  ];

  const interestOptions = [
    { id: 'beach', name: 'Biển', icon: '🏖️' },
    { id: 'culture', name: 'Văn hóa', icon: '🏛️' },
    { id: 'adventure', name: 'Phiêu lưu', icon: '🧗' },
    { id: 'food', name: 'Ẩm thực', icon: '🍜' },
    { id: 'nature', name: 'Thiên nhiên', icon: '🌿' },
    { id: 'city', name: 'Thành phố', icon: '🏙️' },
  ];

  // Convex actions - Use unified search
  const unifiedSearchAction = useAction(api.api.unifiedSearch);

  const handleSearch = async () => {
    // Logic: 
    // 1. Nếu có text query → search với text
    // 2. Nếu chỉ có filters (không có text) → search với filters (dùng default location)
    // 3. Nếu không có cả hai → không search
    const hasQuery = searchQuery.trim().length > 0;
    const hasFilters = selectedFilters.interests.length > 0;
    
    if (!hasQuery && !hasFilters) {
      // Không có gì để search
      return;
    }
    
    setIsSearching(true);
    try {
      // Determine search query: ưu tiên user input, nếu không có thì dùng default
      const searchQueryText = searchQuery.trim() || (hasFilters ? "Việt Nam" : "");
      
      console.log('Searching with:', {
        query: searchQueryText,
        filters: selectedFilters.interests,
        hasQuery,
        hasFilters
      });
      
      const searchResult = await unifiedSearchAction({
        query: searchQueryText,
        filters: {
          budget: selectedFilters.budget ? parseFloat(selectedFilters.budget) : undefined,
          duration: selectedFilters.duration ? parseFloat(selectedFilters.duration) : undefined,
          interests: selectedFilters.interests.length > 0 ? selectedFilters.interests : undefined,
          destination: searchQueryText,
        },
      });

      // Map results to include emoji for mobile
      const mappedResults = (searchResult.results || []).map((item: any) => ({
        ...item,
        image: item.type === 'attraction' ? '🏰' : 
               item.type === 'restaurant' ? '🦐' : 
               item.type === 'hotel' ? '🏨' : 
               item.type === 'flight' ? '✈️' : 
               item.image || '📍',
      }));

      console.log('Search results:', mappedResults.length);
      setSearchResults(mappedResults);
    } catch (error) {
      console.error('Error searching:', error);
      // Fallback to empty results
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleInterest = async (interestId: string) => {
    const newInterests = selectedFilters.interests.includes(interestId)
      ? selectedFilters.interests.filter(id => id !== interestId)
      : [...selectedFilters.interests, interestId];
    
    setSelectedFilters(prev => ({
      ...prev,
      interests: newInterests
    }));

    // Auto-search when filter changes
    // Logic: Nếu có query text → search với text + filter mới
    //        Nếu không có query text nhưng có filter → search với filter (dùng default location)
    const hasQuery = searchQuery.trim().length > 0;
    const hasFilters = newInterests.length > 0;
    
    if (!hasQuery && !hasFilters) {
      // Nếu bỏ hết filters và không có query → clear results
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      // Use search query if available, otherwise use default location for filter-only search
      const queryText = searchQuery.trim() || (hasFilters ? "Việt Nam" : "");
      
      console.log('Filter changed, searching with:', {
        query: queryText,
        filters: newInterests,
        hasQuery,
        hasFilters
      });
      
      const searchResult = await unifiedSearchAction({
        query: queryText,
        filters: {
          budget: selectedFilters.budget ? parseFloat(selectedFilters.budget) : undefined,
          duration: selectedFilters.duration ? parseFloat(selectedFilters.duration) : undefined,
          interests: newInterests.length > 0 ? newInterests : undefined,
          destination: queryText || undefined,
        },
      });

      // Map results to include emoji for mobile
      const mappedResults = (searchResult.results || []).map((item: any) => ({
        ...item,
        image: item.type === 'attraction' ? '🏰' : 
               item.type === 'restaurant' ? '🦐' : 
               item.type === 'hotel' ? '🏨' : 
               item.type === 'flight' ? '✈️' : 
               item.image || '📍',
      }));

      console.log('Filter search results:', mappedResults.length);
      setSearchResults(mappedResults);
    } catch (error) {
      console.error('Error searching with filter:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleItemClick = (item: SearchResult) => {
    // Map type to itemType for navigation
    const itemTypeMap: Record<string, 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport'> = {
      'hotel': 'hotel',
      'flight': 'flight',
      'attraction': 'attraction',
      'restaurant': 'restaurant',
      'destination': 'attraction', // Default destination to attraction
    };
    
    const itemType = itemTypeMap[item.type] || 'attraction';
    const locationParam = item.location ? `&location=${encodeURIComponent(item.location)}` : '';
    router.push(`/item-details?itemId=${item.id}&itemType=${itemType}${locationParam}`);
  };

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity 
      style={styles.resultCard}
      onPress={() => handleItemClick(item)}
    >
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
                onPress={async () => {
                  setSearchQuery(destination.name);
                  // Set filters based on destination categories
                  if (destination.categories && destination.categories.length > 0) {
                    setSelectedFilters(prev => ({
                      ...prev,
                      interests: destination.categories || []
                    }));
                  }
                  // Search with destination name and its categories
                  setIsSearching(true);
                  try {
                    const searchResult = await unifiedSearchAction({
                      query: destination.name,
                      filters: {
                        budget: selectedFilters.budget ? parseFloat(selectedFilters.budget) : undefined,
                        duration: selectedFilters.duration ? parseFloat(selectedFilters.duration) : undefined,
                        interests: destination.categories || undefined,
                        destination: destination.name,
                      },
                    });

                    // Map results to include emoji for mobile
                    const mappedResults = (searchResult.results || []).map((item: any) => ({
                      ...item,
                      image: item.type === 'attraction' ? '🏰' : 
                             item.type === 'restaurant' ? '🦐' : 
                             item.type === 'hotel' ? '🏨' : 
                             item.type === 'flight' ? '✈️' : 
                             item.image || '📍',
                    }));

                    setSearchResults(mappedResults);
                  } catch (error) {
                    console.error('Error searching:', error);
                    setSearchResults([]);
                  } finally {
                    setIsSearching(false);
                  }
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
      {(searchQuery.trim() || selectedFilters.interests.length > 0) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isSearching ? 'Đang tìm kiếm...' : 
              searchQuery.trim() 
                ? (selectedFilters.interests.length > 0 
                    ? `Kết quả cho "${searchQuery}" (${selectedFilters.interests.map(id => interestOptions.find(i => i.id === id)?.name).filter(Boolean).join(', ')})`
                    : `Kết quả cho "${searchQuery}"`)
                : `Kết quả theo danh mục: ${selectedFilters.interests.map(id => interestOptions.find(i => i.id === id)?.name).filter(Boolean).join(', ')}`}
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

