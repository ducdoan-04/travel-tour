import { COLORS } from '@/constants/theme';
import { useTripStore } from '@/store/useTripStore';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useSegments } from 'expo-router';
import React, { useState } from 'react';
import { 
  ScrollView, 
  StyleSheet, 
  Text, 
  TextInput,
  TouchableOpacity, 
  View, 
  Dimensions,
  Platform,
  Image,
  ImageBackground,
} from 'react-native';

const { width } = Dimensions.get('window');

interface HomeWebProps {
  user: User | null | undefined;
  convexUser: any;
  trips: any[];
}

export default function HomeWeb({ user, convexUser, trips }: HomeWebProps) {
  const router = useRouter();
  const segments = useSegments();
  const { trips: storeTrips } = useTripStore();
  
  const currentRoute = segments[segments.length - 1] || 'index';
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [activeFilter, setActiveFilter] = useState(0);
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const displayName = convexUser?.name || 
    user?.fullName || 
    (user?.firstName && user?.lastName 
      ? `${user.firstName} ${user.lastName}`.trim()
      : user?.firstName || user?.lastName || 'Traveler');

  const upcomingTrips = (trips || []).filter(trip => 
    trip.status === 'confirmed' || trip.status === 'planning'
  );

  const popularDestinations = [
    { name: "Đà Nẵng", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800", price: "2.5M", days: "3 ngày", oldPrice: "3.5M", discount: 30 },
    { name: "Phú Quốc", image: "https://images.unsplash.com/photo-1507525421304-6b7232bb0b41?w=800", price: "3M", days: "4 ngày", oldPrice: "4.2M", discount: 28 },
    { name: "Hạ Long", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800", price: "1.8M", days: "2 ngày", oldPrice: "2.5M", discount: 28 },
    { name: "Hội An", image: "https://images.unsplash.com/photo-1507525421304-6b7232bb0b41?w=800", price: "2M", days: "3 ngày", oldPrice: "2.8M", discount: 28 },
    { name: "Sapa", image: "https://images.unsplash.com/photo-1507525421304-6b7232bb0b41?w=800", price: "2.2M", days: "3 ngày", oldPrice: "3M", discount: 27 },
    { name: "Nha Trang", image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800", price: "2.8M", days: "4 ngày", oldPrice: "3.8M", discount: 26 },
  ];

  // Hero background image URL - beautiful tropical beach paradise scene
  // High quality travel/beach scene perfect for hero section
  const heroBackgroundImage = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=95&auto=format&fit=crop";

  return (
    <View style={styles.container}>
      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <View style={styles.navLeft}>
          <TouchableOpacity style={styles.logo}>
            <Ionicons name="airplane" size={28} color={COLORS.primary} />
            <Text style={styles.logoText}>TravelTour</Text>
          </TouchableOpacity>
          <View style={styles.navLinks}>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => {
                if (currentRoute !== 'index') {
                  router.replace('/(tabs)/index');
                }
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
                  style={styles.profileAvatar}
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
        {/* Hero Section with Search */}
        <ImageBackground 
          source={{ uri: heroBackgroundImage }}
          style={styles.heroSection}
          imageStyle={styles.heroBackgroundImage}
        >
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Điểm đến của bạn là gì?</Text>
            <View style={styles.searchCard}>
              <View style={styles.searchRow}>
                <View style={styles.searchField}>
                  <View style={styles.searchFieldHeader}>
                    <Ionicons name="location-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.searchLabel}>TỪ</Text>
                  </View>
                  <TextInput 
                    style={styles.searchInput}
                    placeholder="Hà Nội"
                    placeholderTextColor={COLORS.textSecondary}
                    value={fromLocation}
                    onChangeText={setFromLocation}
                  />
                </View>
                <View style={styles.searchField}>
                  <View style={styles.searchFieldHeader}>
                    <Ionicons name="location" size={16} color={COLORS.primary} />
                    <Text style={styles.searchLabel}>ĐẾN</Text>
                  </View>
                  <TextInput 
                    style={styles.searchInput}
                    placeholder="Đà Nẵng"
                    placeholderTextColor={COLORS.textSecondary}
                    value={toLocation}
                    onChangeText={setToLocation}
                  />
                </View>
              </View>
              <View style={styles.searchRow}>
                <View style={styles.searchField}>
                  <View style={styles.searchFieldHeader}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.searchLabel}>NGÀY ĐI</Text>
                  </View>
                  {Platform.OS === 'web' ? (
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      style={{
                        width: '100%',
                        backgroundColor: COLORS.background,
                        padding: '14px 18px',
                        borderRadius: 12,
                        fontSize: 16,
                        lineHeight: '1.5',
                        color: COLORS.text,
                        border: `2px solid ${COLORS.surfaceLight}`,
                        fontFamily: 'inherit',
                        outline: 'none',
                        transition: 'all 0.2s',
                        boxSizing: 'border-box',
                        minHeight: '50px',
                        cursor: 'pointer',
                        appearance: 'none',
                        WebkitAppearance: 'none',
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = COLORS.primary;
                        e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = COLORS.surfaceLight;
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  ) : (
                    <TextInput 
                      style={styles.searchInput}
                      placeholder="Chọn ngày"
                      placeholderTextColor={COLORS.textSecondary}
                      value={departureDate}
                      onChangeText={setDepartureDate}
                    />
                  )}
                </View>
                <View style={styles.searchField}>
                  <View style={styles.searchFieldHeader}>
                    <Ionicons name="calendar" size={16} color={COLORS.primary} />
                    <Text style={styles.searchLabel}>NGÀY VỀ</Text>
                  </View>
                  {Platform.OS === 'web' ? (
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      min={departureDate || undefined}
                      style={{
                        width: '100%',
                        backgroundColor: COLORS.background,
                        padding: '14px 18px',
                        borderRadius: 12,
                        fontSize: 16,
                        lineHeight: '1.5',
                        color: COLORS.text,
                        border: `2px solid ${COLORS.surfaceLight}`,
                        fontFamily: 'inherit',
                        outline: 'none',
                        transition: 'all 0.2s',
                        boxSizing: 'border-box',
                        minHeight: '50px',
                        cursor: 'pointer',
                        appearance: 'none',
                        WebkitAppearance: 'none',
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = COLORS.primary;
                        e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = COLORS.surfaceLight;
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  ) : (
                    <TextInput 
                      style={styles.searchInput}
                      placeholder="Chọn ngày"
                      placeholderTextColor={COLORS.textSecondary}
                      value={returnDate}
                      onChangeText={setReturnDate}
                    />
                  )}
                </View>
              </View>
              <View style={styles.searchRow}>
                <View style={styles.searchField}>
                  <View style={styles.searchFieldHeader}>
                    <Ionicons name="people-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.searchLabel}>SỐ KHÁCH</Text>
                  </View>
                  <View style={styles.guestControl}>
                    <TouchableOpacity 
                      style={styles.guestButton}
                      onPress={() => setGuests(Math.max(1, guests - 1))}
                    >
                      <Text style={styles.guestButtonText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.guestValue}>{guests}</Text>
                    <TouchableOpacity 
                      style={styles.guestButton}
                      onPress={() => setGuests(guests + 1)}
                    >
                      <Text style={styles.guestButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.searchField}>
                  <View style={styles.searchFieldHeader}>
                    <Ionicons name="bed-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.searchLabel}>SỐ PHÒNG</Text>
                  </View>
                  <View style={styles.guestControl}>
                    <TouchableOpacity 
                      style={styles.guestButton}
                      onPress={() => setRooms(Math.max(1, rooms - 1))}
                    >
                      <Text style={styles.guestButtonText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.guestValue}>{rooms}</Text>
                    <TouchableOpacity 
                      style={styles.guestButton}
                      onPress={() => setRooms(rooms + 1)}
                    >
                      <Text style={styles.guestButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.searchButton}
                onPress={() => {
                  // Navigate to explore with search params
                  const params = new URLSearchParams();
                  if (toLocation) params.set('destination', toLocation);
                  if (fromLocation) params.set('from', fromLocation);
                  if (departureDate) params.set('departureDate', departureDate);
                  if (returnDate) params.set('returnDate', returnDate);
                  params.set('guests', guests.toString());
                  params.set('rooms', rooms.toString());
                  
                  router.push(`/(tabs)/explore?${params.toString()}`);
                }}
              >
                <Ionicons name="search" size={20} color={COLORS.white} />
                <Text style={styles.searchButtonText}>Tìm kiếm ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>

        {/* Best Deals Section */}
        <View style={styles.dealsSection}>
          <View style={styles.dealsHeader}>
            <Text style={styles.dealsTitle}>Ưu đãi tốt nhất</Text>
            <View style={styles.dealsSearch}>
              <Ionicons name="search" size={20} color={COLORS.textSecondary} />
              <TextInput 
                style={styles.dealsSearchInput}
                placeholder="Tìm kiếm điểm đến..."
                placeholderTextColor={COLORS.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={() => {
                  if (searchQuery.trim()) {
                    router.push(`/(tabs)/explore?destination=${encodeURIComponent(searchQuery)}`);
                  }
                }}
              />
              <TouchableOpacity 
                style={styles.dealsSearchButton}
                onPress={() => {
                  if (searchQuery.trim()) {
                    router.push(`/(tabs)/explore?destination=${encodeURIComponent(searchQuery)}`);
                  }
                }}
              >
                <Text style={styles.dealsSearchButtonText}>Tìm kiếm</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Filter Buttons */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.filtersContainer}
            contentContainerStyle={styles.filtersContent}
          >
            {['Tất cả', 'Đà Nẵng', 'Phú Quốc', 'Hạ Long', 'Hội An', 'Sapa', 'Nha Trang'].map((filter, index) => (
              <TouchableOpacity 
                key={index}
                style={[styles.filterButton, activeFilter === index && styles.filterButtonActive]}
                onPress={() => setActiveFilter(index)}
              >
                <Text style={[styles.filterText, activeFilter === index && styles.filterTextActive]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Deal Cards Grid */}
          <View style={styles.dealsGrid}>
            {popularDestinations
              .filter(dest => 
                !searchQuery || 
                dest.name.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((destination, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.dealCard}
                onPress={() => router.push('/(tabs)/explore')}
                activeOpacity={0.9}
              >
                <View style={styles.dealBadge}>
                  <Text style={styles.dealBadgeText}>{destination.discount}% OFF</Text>
                </View>
                <TouchableOpacity 
                  style={styles.dealFavorite}
                  onPress={(e) => {
                    e.stopPropagation();
                    const newFavorites = new Set(favorites);
                    if (newFavorites.has(destination.name)) {
                      newFavorites.delete(destination.name);
                    } else {
                      newFavorites.add(destination.name);
                    }
                    setFavorites(newFavorites);
                  }}
                >
                  <Ionicons 
                    name={favorites.has(destination.name) ? "heart" : "heart-outline"} 
                    size={20} 
                    color={favorites.has(destination.name) ? "#FF6B6B" : COLORS.text} 
                  />
                </TouchableOpacity>
                <ImageBackground 
                  source={{ uri: destination.image }}
                  style={styles.dealImage}
                  imageStyle={styles.dealImageStyle}
                >
                  <View style={styles.dealImageOverlay} />
                </ImageBackground>
                <View style={styles.dealContent}>
                  <View style={styles.dealHeader}>
                    <Text style={styles.dealName}>Tốt nhất tại {destination.name}</Text>
                    <View style={styles.dealRating}>
                      <Ionicons name="star" size={16} color="#FFD700" />
                      <Text style={styles.dealRatingText}>4.5</Text>
                    </View>
                  </View>
                  <View style={styles.dealDetails}>
                    <View style={styles.dealDetailRow}>
                      <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.dealInfo}>{destination.days} 2 đêm</Text>
                    </View>
                    <View style={styles.dealDetailRow}>
                      <Ionicons name="airplane-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.dealInfo}>Bao gồm vé máy bay khứ hồi*</Text>
                    </View>
                    <View style={styles.dealDetailRow}>
                      <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.dealDate}>6 Th3 - Th11 2024</Text>
                    </View>
                    <View style={styles.dealDetailRow}>
                      <Ionicons name="alarm-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.dealBookBy}>Đặt trước 30 Th10 2024</Text>
                    </View>
                  </View>
                  <View style={styles.dealPriceContainer}>
                    <View style={styles.dealPrice}>
                      <Text style={styles.dealPriceOld}>{destination.oldPrice} VND</Text>
                      <View style={styles.dealPriceMain}>
                        <Text style={styles.dealPriceNew}>{destination.price} VND</Text>
                        <Text style={styles.dealPricePer}>/ người</Text>
                      </View>
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.dealButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      // Navigate to booking with destination data
                      router.push({
                        pathname: '/booking',
                        params: {
                          destination: destination.name,
                          price: destination.price,
                          days: destination.days,
                          image: destination.image,
                          oldPrice: destination.oldPrice,
                          discount: destination.discount.toString(),
                        },
                      });
                    }}
                  >
                    <Text style={styles.dealButtonText}>Đặt ngay</Text>
                    <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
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
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          backgroundColor: COLORS.surfaceLight,
        },
      },
    }),
  },
  navButtonPrimary: {
    backgroundColor: COLORS.primary,
    ...Platform.select({
      web: {
        ':hover': {
          backgroundColor: '#0C94C7',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
        },
      },
    }),
  },
  navButtonText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
  },
  navButtonTextPrimary: {
    color: COLORS.white,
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
  heroSection: {
    paddingVertical: 100,
    paddingHorizontal: 40,
    minHeight: 700,
    justifyContent: 'center',
    position: 'relative',
  },
  heroBackgroundImage: {
    resizeMode: 'cover',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.85) 0%, rgba(59, 130, 246, 0.75) 50%, rgba(14, 165, 233, 0.85) 100%)',
  },
  heroContent: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    position: 'relative',
    zIndex: 1,
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 40,
    textAlign: 'center',
    textShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
    letterSpacing: -1,
  },
  searchCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 32,
    ...Platform.select({
      web: {
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
        backdropFilter: 'blur(10px)',
      },
    }),
  },
  searchRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  searchField: {
    flex: 1,
  },
  searchFieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  searchLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  searchInput: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 12,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    ...Platform.select({
      web: {
        transition: 'all 0.2s',
        ':focus': {
          borderColor: COLORS.primary,
          outline: 'none',
          boxShadow: '0 0 0 3px rgba(14, 165, 233, 0.1)',
        },
      },
    }),
  },
  guestControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    paddingVertical: 4,
    ...Platform.select({
      web: {
        transition: 'all 0.2s',
        ':hover': {
          borderColor: COLORS.primary,
        },
      },
    }),
  },
  guestButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          backgroundColor: COLORS.surfaceLight,
        },
        ':active': {
          transform: 'scale(0.95)',
        },
      },
    }),
  },
  guestButtonText: {
    fontSize: 22,
    color: COLORS.primary,
    fontWeight: '700',
  },
  guestValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 12,
    marginTop: 12,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.3s',
        ':hover': {
          backgroundColor: '#0C94C7',
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 20px rgba(14, 165, 233, 0.4)',
        },
        ':active': {
          transform: 'translateY(0)',
        },
      },
    }),
  },
  searchButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  dealsSection: {
    paddingHorizontal: 40,
    paddingVertical: 40,
    maxWidth: 1400,
    width: '100%',
    alignSelf: 'center',
  },
  dealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  dealsTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.text,
  },
  dealsSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  dealsSearchInput: {
    width: 200,
    fontSize: 14,
    color: COLORS.text,
  },
  dealsSearchButton: {
    backgroundColor: COLORS.grey,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  dealsSearchButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  filtersContainer: {
    marginBottom: 32,
  },
  filtersContent: {
    gap: 12,
  },
  filterButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          borderColor: COLORS.primary,
          backgroundColor: `${COLORS.primary}10`,
        },
      },
    }),
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
      },
    }),
  },
  filterText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  dealsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    justifyContent: 'flex-start',
  },
  dealCard: {
    width: (width - 80 - 48) / 3,
    minWidth: 360,
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        cursor: 'pointer',
        transition: 'all 0.3s',
        ':hover': {
          transform: 'translateY(-8px)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
        },
      },
    }),
  },
  dealBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    zIndex: 1,
  },
  dealBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  dealFavorite: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  dealImage: {
    width: '100%',
    height: 220,
    overflow: 'hidden',
  },
  dealImageStyle: {
    resizeMode: 'cover',
  },
  dealImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  dealContent: {
    padding: 20,
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  dealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  dealName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    marginRight: 12,
    lineHeight: 24,
  },
  dealRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dealRatingText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: 4,
  },
  dealDetails: {
    marginBottom: 20,
    gap: 10,
  },
  dealDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dealInfo: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  dealDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    flex: 1,
  },
  dealBookBy: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
  },
  dealPriceContainer: {
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
  },
  dealPrice: {
    flexDirection: 'column',
  },
  dealPriceOld: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
    marginBottom: 6,
  },
  dealPriceMain: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  dealPriceNew: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  dealPricePer: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          backgroundColor: '#0C94C7',
          transform: 'scale(1.02)',
        },
      },
    }),
  },
  dealButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
});

