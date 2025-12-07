import { COLORS } from '@/constants/theme';
import { useTripStore } from '@/store/useTripStore';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { 
  ScrollView, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  StatusBar,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';

interface HomeMobileProps {
  user: User | null | undefined;
  convexUser: any;
  trips: any[];
}

export default function HomeMobile({ user, convexUser, trips }: HomeMobileProps) {
  const router = useRouter();

  const displayName = convexUser?.name || 
    user?.fullName || 
    (user?.firstName && user?.lastName 
      ? `${user.firstName} ${user.lastName}`.trim()
      : user?.firstName || user?.lastName || 'Traveler');

  const upcomingTrips = trips.filter(trip => 
    trip.status === 'confirmed' || trip.status === 'planning'
  );

  // Convex actions for Foursquare API
  const searchAttractions = useAction(api.api.searchAttractions);

  const [quickSuggestions, setQuickSuggestions] = useState([
    { name: "Đà Nẵng", image: "🏖️", days: "3 ngày", color: "#0EA5E9" },
    { name: "Phú Quốc", image: "🏝️", days: "4 ngày", color: "#06B6D4" },
    { name: "Hạ Long", image: "⛵", days: "2 ngày", color: "#3B82F6" },
    { name: "Hội An", image: "🏮", days: "3 ngày", color: "#8B5CF6" },
  ]);

  // Load quick suggestions from Foursquare API
  useEffect(() => {
    const loadQuickSuggestions = async () => {
      const cities = ["Đà Nẵng", "Phú Quốc", "Hạ Long", "Hội An"];
      const suggestions: any[] = [];
      const colors = ["#0EA5E9", "#06B6D4", "#3B82F6", "#8B5CF6"];
      const emojis = ["🏖️", "🏝️", "⛵", "🏮"];

      try {
        for (let i = 0; i < cities.length; i++) {
          try {
            const result = await searchAttractions({ location: cities[i] });
            if (result.results && result.results.length > 0) {
              suggestions.push({
                name: cities[i],
                image: emojis[i],
                days: "3 ngày",
                color: colors[i],
              });
            }
          } catch (error) {
            console.error(`Error loading ${cities[i]}:`, error);
            // Keep default suggestion
            suggestions.push({
              name: cities[i],
              image: emojis[i],
              days: "3 ngày",
              color: colors[i],
            });
          }
        }

        if (suggestions.length > 0) {
          setQuickSuggestions(suggestions);
        }
      } catch (error) {
        console.error('Error loading quick suggestions:', error);
      }
    };

    loadQuickSuggestions();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Chào buổi sáng";
    if (hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName} numberOfLines={1}>
                {displayName}
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.profileButton}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <View style={styles.avatarContainer}>
                {convexUser?.avatar ? (
                  <View style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>
                    {displayName.charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <TouchableOpacity 
            style={styles.searchBar}
            onPress={() => router.push('/(tabs)/explore')}
            activeOpacity={0.7}
          >
            <View style={styles.searchIconContainer}>
              <Ionicons name="search" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.searchPlaceholder}>Tìm kiếm điểm đến...</Text>
          </TouchableOpacity>

          {/* Upcoming Trips */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Chuyến đi sắp tới</Text>
              {upcomingTrips.length > 0 && (
                <TouchableOpacity onPress={() => router.push('/my-trips')}>
                  <Text style={styles.seeAllText}>Xem tất cả</Text>
                </TouchableOpacity>
              )}
            </View>
            {upcomingTrips.length > 0 ? (
              <View style={styles.tripsContainer}>
                {upcomingTrips.slice(0, 2).map((trip) => (
                  <TouchableOpacity 
                    key={trip._id} 
                    style={styles.tripCard}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/trip/${trip._id}`)}
                  >
                    <View style={styles.tripCardContent}>
                      <View style={styles.tripIconContainer}>
                        <Ionicons name="airplane" size={24} color={COLORS.primary} />
                      </View>
                      <View style={styles.tripInfo}>
                        <Text style={styles.tripTitle} numberOfLines={1}>{trip.title}</Text>
                        <View style={styles.tripLocationRow}>
                          <Ionicons name="location" size={14} color={COLORS.textSecondary} />
                          <Text style={styles.tripDestination} numberOfLines={1}>
                            {trip.destination}
                          </Text>
                        </View>
                        <View style={styles.tripDateRow}>
                          <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
                          <Text style={styles.tripDate}>
                            {new Date(trip.startDate).toLocaleDateString('vi-VN', { 
                              day: '2-digit', 
                              month: '2-digit' 
                            })} - {new Date(trip.endDate).toLocaleDateString('vi-VN', { 
                              day: '2-digit', 
                              month: '2-digit' 
                            })}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={[
                      styles.tripStatusBadge,
                      trip.status === 'confirmed' && styles.tripStatusBadgeConfirmed
                    ]}>
                      <Text style={[
                        styles.statusText,
                        trip.status === 'confirmed' && styles.statusTextConfirmed
                      ]}>
                        {trip.status === 'confirmed' ? 'Đã xác nhận' : 'Đang lên kế hoạch'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.emptyState}
                onPress={() => router.push('/(tabs)/planning')}
                activeOpacity={0.7}
              >
                <View style={styles.emptyIconContainer}>
                  <Ionicons name="airplane-outline" size={56} color={COLORS.primary} />
                </View>
                <Text style={styles.emptyText}>Chưa có chuyến đi nào</Text>
                <Text style={styles.emptySubtext}>
                  Bắt đầu lên kế hoạch chuyến đi đầu tiên của bạn
                </Text>
                <View style={styles.emptyButton}>
                  <Ionicons name="add-circle" size={20} color={COLORS.white} />
                  <Text style={styles.emptyButtonText}>Tạo chuyến đi</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Quick Suggestions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gợi ý nhanh</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={styles.suggestionsContainer}
              contentContainerStyle={styles.suggestionsContent}
            >
              {quickSuggestions.map((suggestion, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[
                    styles.suggestionCard,
                    { borderLeftColor: suggestion.color }
                  ]}
                  activeOpacity={0.8}
                >
                  <View style={[styles.suggestionIconContainer, { backgroundColor: `${suggestion.color}15` }]}>
                    <Text style={styles.suggestionEmoji}>{suggestion.image}</Text>
                  </View>
                  <Text style={styles.suggestionName} numberOfLines={1}>{suggestion.name}</Text>
                  <Text style={styles.suggestionDays}>{suggestion.days}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => router.push('/(tabs)/planning')}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: `${COLORS.primary}15` }]}>
                  <Ionicons name="add-circle" size={28} color={COLORS.primary} />
                </View>
                <Text style={styles.actionText}>Tạo chuyến đi</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => router.push('/(tabs)/explore')}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: `${COLORS.secondary}15` }]}>
                  <Ionicons name="search" size={28} color={COLORS.secondary} />
                </View>
                <Text style={styles.actionText}>Tìm kiếm</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: '#8B5CF615' }]}>
                  <Ionicons name="map" size={28} color="#8B5CF6" />
                </View>
                <Text style={styles.actionText}>Bản đồ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
    paddingBottom: 20,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontWeight: '500',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  profileButton: {
    padding: 4,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceLight,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${COLORS.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  searchPlaceholder: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  tripsContainer: {
    gap: 12,
  },
  tripCard: {
    backgroundColor: COLORS.surface,
    padding: 18,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  tripCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tripIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tripInfo: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  tripLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  tripDestination: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  tripDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tripDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  tripStatusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
  },
  tripStatusBadgeConfirmed: {
    backgroundColor: `${COLORS.primary}15`,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.grey,
  },
  statusTextConfirmed: {
    color: COLORS.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    elevation: 1,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.white,
  },
  suggestionsContainer: {
    marginTop: -8,
  },
  suggestionsContent: {
    paddingRight: 20,
  },
  suggestionCard: {
    backgroundColor: COLORS.surface,
    padding: 18,
    borderRadius: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  suggestionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  suggestionEmoji: {
    fontSize: 28,
  },
  suggestionName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  suggestionDays: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 16,
    minWidth: 100,
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
});


