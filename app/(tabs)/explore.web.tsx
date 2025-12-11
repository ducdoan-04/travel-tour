import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { api } from '@/convex/_generated/api';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useAction } from 'convex/react';
import { useRouter, useSegments } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface ExploreWebProps {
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

export default function ExploreWeb({ user, convexUser }: ExploreWebProps) {
  const router = useRouter();
  const segments = useSegments();
  const currentRoute = segments[segments.length - 1] || 'index';
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    budget: '',
    duration: '',
    interests: [] as string[],
  });
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const popularDestinations = [
    { name: "Đà Nẵng", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&q=80&auto=format&fit=crop", type: "destination", categories: ["beach", "city"] },
    { name: "Phú Quốc", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80&auto=format&fit=crop", type: "destination", categories: ["beach", "nature"] },
    { name: "Hạ Long", image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&q=80&auto=format&fit=crop", type: "destination", categories: ["nature", "adventure"] },
    { name: "Hội An", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&q=80&auto=format&fit=crop", type: "destination", categories: ["culture", "city"] },
    { name: "Sapa", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80&auto=format&fit=crop", type: "destination", categories: ["nature", "adventure"] },
    { name: "Nha Trang", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&q=80&auto=format&fit=crop", type: "destination", categories: ["beach", "city"] },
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

      console.log('Search results:', searchResult.results?.length || 0);
      setSearchResults(searchResult.results || []);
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
      
      console.log('Filter search results:', searchResult.results?.length || 0);
      setSearchResults(searchResult.results || []);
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
      <Image source={{ uri: item.image }} style={styles.resultImage} resizeMode="cover" />
      <View style={styles.resultInfo}>
        <View style={styles.resultHeader}>
          <View>
            <Text style={styles.resultName}>{item.name}</Text>
            <View style={styles.resultLocationRow}>
              <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
              <Text style={styles.resultLocation}>{item.location}</Text>
            </View>
          </View>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
        </View>
        <Text style={styles.resultDescription}>{item.description}</Text>
        {item.price && (
          <Text style={styles.price}>
            {item.price.toLocaleString('vi-VN')} VND
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <View style={styles.navLeft}>
          <TouchableOpacity 
            style={styles.logo}
            onPress={() => router.push('/(tabs)/index')}
          >
            <Ionicons name="airplane" size={28} color={COLORS.primary} />
            <Text style={styles.logoText}>TravelTour</Text>
          </TouchableOpacity>
          <View style={styles.navLinks}>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => {
                router.replace('/(tabs)');
              }}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'index' && styles.navLinkTextActive
              ]}>Trang chủ</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'explore' && styles.navLinkTextActive
              ]}>Khám phá</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/(tabs)/planning')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'planning' && styles.navLinkTextActive
              ]}>Lịch trình</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/(tabs)/ai-chat')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'ai-chat' && styles.navLinkTextActive
              ]}>Travel Assistant</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.navRight}>
          <TouchableOpacity 
            style={styles.profileIconButton}
            onPress={() => router.push('/(tabs)/profile')}
          >
            {convexUser?.avatar ? (
              <View style={styles.avatarContainer}>
                <Image 
                  source={{ uri: convexUser.avatar }} 
                  style={[
                    styles.profileAvatar,
                    currentRoute === 'profile' && { borderColor: COLORS.primary }
                  ]}
                />
                {currentRoute === 'profile' && <View style={styles.avatarActiveIndicator} />}
              </View>
            ) : (
              <View style={[
                styles.profileAvatarPlaceholder,
                currentRoute === 'profile' && styles.profileAvatarActive
              ]}>
                <Ionicons 
                  name="person" 
                  size={22} 
                  color={currentRoute === 'profile' ? COLORS.white : COLORS.text} 
                />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Search Section */}
        <View style={styles.searchSection}>
          <Text style={styles.pageTitle}>Khám phá điểm đến</Text>
          <Text style={styles.pageSubtitle}>Tìm kiếm và khám phá những địa điểm tuyệt vời</Text>
          
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={24} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm điểm đến, khách sạn, nhà hàng..."
                placeholderTextColor={COLORS.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
              />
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
          </View>

          {/* Filters */}
          <View style={styles.filtersSection}>
            <Text style={styles.filterTitle}>Sở thích</Text>
            <View style={styles.filterChips}>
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
            </View>
          </View>
        </View>

        {/* Popular Destinations */}
        {!searchQuery && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Điểm đến phổ biến</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.destinationsScroll}>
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
                      setSearchResults(searchResult.results || []);
                    } catch (error) {
                      console.error('Error searching:', error);
                      setSearchResults([]);
                    } finally {
                      setIsSearching(false);
                    }
                  }}
                >
                  <Image source={{ uri: destination.image }} style={styles.destinationImage} resizeMode="cover" />
                  <View style={styles.destinationOverlay} />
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
                scrollEnabled={false}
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
    position: 'sticky',
    top: 0,
    zIndex: 100,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
      },
    }),
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 32,
  },
  navLink: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
      },
    }),
  },
  navLinkText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
    ...Platform.select({
      web: {
        transition: 'color 0.2s',
        ':hover': {
          color: COLORS.primary,
        },
      },
    }),
  },
  navLinkTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileIconButton: {
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          transform: 'scale(1.05)',
        },
      },
    }),
  },
  avatarContainer: {
    position: 'relative',
  },
  profileAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Platform.select({
      web: {
        transition: 'all 0.2s',
      },
    }),
  },
  avatarActiveIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  profileAvatarPlaceholder: {
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    width: 42,
    height: 42,
    borderRadius: 21,
    ...Platform.select({
      web: {
        transition: 'all 0.2s',
      },
    }),
  },
  profileAvatarActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  scrollView: {
    flex: 1,
  },
  searchSection: {
    paddingHorizontal: 40,
    paddingTop: 60,
    paddingBottom: 40,
    backgroundColor: COLORS.surface,
  },
  pageTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
    letterSpacing: -1,
  },
  pageSubtitle: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginBottom: 40,
  },
  searchContainer: {
    marginBottom: 32,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.xl,
    gap: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...SHADOWS.lg,
    ...Platform.select({
      web: {
        outline: 'none',
        transition: 'all 0.2s ease',
        ':focus-within': {
          borderColor: COLORS.primary,
          boxShadow: `0 0 0 4px ${COLORS.primary}15`,
        },
      },
    }),
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    ...Platform.select({
      web: {
        outline: 'none',
        borderWidth: 0,
        ':focus': {
          outline: 'none',
          borderWidth: 0,
        },
      },
    }),
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: COLORS.primaryDark,
          transform: 'translateY(-1px)',
          ...SHADOWS.md,
        },
        ':active': {
          transform: 'translateY(0)',
        },
      },
    }),
  },
  filtersSection: {
    marginTop: 8,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: COLORS.surfaceLight,
          borderColor: COLORS.primaryLight,
        },
      },
    }),
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...SHADOWS.sm,
    ...Platform.select({
      web: {
        ':hover': {
          backgroundColor: COLORS.primaryDark,
          ...SHADOWS.md,
        },
      },
    }),
  },
  filterEmoji: {
    fontSize: 18,
  },
  filterText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  section: {
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  destinationsScroll: {
    marginHorizontal: -40,
    paddingHorizontal: 40,
  },
  destinationCard: {
    width: 280,
    height: 200,
    borderRadius: RADIUS.xl,
    marginRight: SPACING.lg,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.md,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        ':hover': {
          transform: 'translateY(-6px) scale(1.02)',
          ...SHADOWS.xl,
        },
      },
    }),
  },
  destinationImage: {
    width: '100%',
    height: '100%',
  },
  destinationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)',
  },
  destinationName: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  resultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        ':hover': {
          transform: 'translateY(-4px)',
          borderColor: COLORS.primaryLight,
          ...SHADOWS.lg,
        },
      },
    }),
  },
  resultImage: {
    width: 200,
    height: 160,
  },
  resultInfo: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  resultName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  resultLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resultLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rating: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  resultDescription: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 12,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});

