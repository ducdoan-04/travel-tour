import { COLORS } from '@/constants/theme';
import { api } from '@/convex/_generated/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useTripStore } from '@/store/useTripStore';
import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform, Dimensions } from 'react-native';

const isWeb = Platform.OS === 'web';
const maxWidth = 600;

export default function HomeScreen() {
  const { user } = useUser();
  const { setUser } = useAuthStore();
  const { trips, setTrips } = useTripStore();

  // Lấy user data từ Convex
  const convexUser = useQuery(api.users.getUser, 
    user ? { clerkId: user.id } : "skip"
  );

  // Lấy trips của user
  const userTrips = useQuery(api.trips.getUserTrips, 
    convexUser ? { userId: convexUser._id } : "skip"
  );

  useEffect(() => {
    if (user) {
      setUser(user);
    }
  }, [user, setUser]);

  useEffect(() => {
    if (userTrips) {
      setTrips(userTrips);
    }
  }, [userTrips, setTrips]);

  const upcomingTrips = trips.filter(trip => 
    trip.status === 'confirmed' || trip.status === 'planning'
  );

  const quickSuggestions = [
    { name: "Đà Nẵng", image: "🏖️", days: "3 ngày" },
    { name: "Phú Quốc", image: "🏝️", days: "4 ngày" },
    { name: "Hạ Long", image: "⛵", days: "2 ngày" },
    { name: "Hội An", image: "🏮", days: "3 ngày" },
  ];

  return (
    <View style={styles.wrapper}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Xin chào!</Text>
          <Text style={styles.userName}>
            {convexUser?.name || 
              user?.fullName || 
              (user?.firstName && user?.lastName 
                ? `${user.firstName} ${user.lastName}`.trim()
                : user?.firstName || user?.lastName || 'Traveler')}
          </Text>
        </View>
        <TouchableOpacity style={styles.profileButton}>
          <Ionicons name="person-circle-outline" size={32} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <TouchableOpacity style={styles.searchBar}>
        <Ionicons name="search" size={20} color={COLORS.textSecondary} />
        <Text style={styles.searchPlaceholder}>Tìm kiếm điểm đến...</Text>
      </TouchableOpacity>

      {/* Upcoming Trips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Chuyến đi sắp tới</Text>
        {upcomingTrips.length > 0 ? (
          upcomingTrips.slice(0, 2).map((trip) => (
            <TouchableOpacity key={trip._id} style={styles.tripCard}>
              <View style={styles.tripInfo}>
                <Text style={styles.tripTitle}>{trip.title}</Text>
                <Text style={styles.tripDestination}>{trip.destination}</Text>
                <Text style={styles.tripDate}>
                  {new Date(trip.startDate).toLocaleDateString('vi-VN')} - 
                  {new Date(trip.endDate).toLocaleDateString('vi-VN')}
                </Text>
              </View>
              <View style={styles.tripStatus}>
                <Text style={[
                  styles.statusText,
                  { color: trip.status === 'confirmed' ? COLORS.primary : COLORS.grey }
                ]}>
                  {trip.status === 'confirmed' ? 'Đã xác nhận' : 'Đang lên kế hoạch'}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="airplane-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Chưa có chuyến đi nào</Text>
            <Text style={styles.emptySubtext}>Bắt đầu lên kế hoạch chuyến đi đầu tiên của bạn</Text>
          </View>
        )}
      </View>

      {/* Quick Suggestions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Gợi ý nhanh</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsContainer}>
          {quickSuggestions.map((suggestion, index) => (
            <TouchableOpacity key={index} style={styles.suggestionCard}>
              <Text style={styles.suggestionEmoji}>{suggestion.image}</Text>
              <Text style={styles.suggestionName}>{suggestion.name}</Text>
              <Text style={styles.suggestionDays}>{suggestion.days}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="add-circle" size={24} color={COLORS.primary} />
            <Text style={styles.actionText}>Tạo chuyến đi</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="search" size={24} color={COLORS.primary} />
            <Text style={styles.actionText}>Tìm kiếm</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="map" size={24} color={COLORS.primary} />
            <Text style={styles.actionText}>Bản đồ</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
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
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  profileButton: {
    padding: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 24,
  },
  searchPlaceholder: {
    marginLeft: 12,
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  tripCard: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripInfo: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  tripDestination: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  tripDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  tripStatus: {
    alignItems: 'flex-end',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  suggestionsContainer: {
    marginTop: -8,
  },
  suggestionCard: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  suggestionEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  suggestionDays: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    minWidth: 80,
  },
  actionText: {
    fontSize: 12,
    color: COLORS.text,
    marginTop: 8,
    textAlign: 'center',
  },
});
