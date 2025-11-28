import { COLORS } from '@/constants/theme';
import { useUser, useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform, Dimensions } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const maxWidth = 600;

export default function ProfileScreen() {
  const { user: clerkUser } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const { logout } = useAuthStore();
  
  // Lấy user từ Convex (ưu tiên Convex, fallback Clerk)
  const convexUser = useQuery(
    api.users.getUser,
    clerkUser?.id ? { clerkId: clerkUser.id } : "skip"
  );
  
  // Xử lý name: ưu tiên từ Convex, nếu không có thì lấy từ Clerk
  const displayName = convexUser?.name || 
    clerkUser?.fullName || 
    (clerkUser?.firstName && clerkUser?.lastName 
      ? `${clerkUser.firstName} ${clerkUser.lastName}`.trim()
      : clerkUser?.firstName || clerkUser?.lastName || "User");
  
  // Lấy chữ cái đầu cho avatar
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await signOut();
      logout();
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Đăng xuất thất bại. Vui lòng thử lại.');
    }
  };

  const menuItems = [
    { id: 'trips', title: 'Chuyến đi của tôi', icon: 'airplane-outline', color: COLORS.primary },
    { id: 'favorites', title: 'Yêu thích', icon: 'heart-outline', color: '#FF6B6B' },
    { id: 'bookings', title: 'Đặt chỗ', icon: 'receipt-outline', color: '#4ECDC4' },
    { id: 'settings', title: 'Cài đặt', icon: 'settings-outline', color: COLORS.grey },
    { id: 'help', title: 'Trợ giúp', icon: 'help-circle-outline', color: '#FFA726' },
    { id: 'about', title: 'Giới thiệu', icon: 'information-circle-outline', color: '#9C27B0' },
  ];

  const stats = [
    { label: 'Chuyến đi', value: '5', icon: 'airplane' },
    { label: 'Điểm đến', value: '12', icon: 'location' },
    { label: 'Đánh giá', value: '4.8', icon: 'star' },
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
        <View style={styles.profileInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {avatarInitial}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {displayName}
            </Text>
            <Text style={styles.userEmail}>
              {clerkUser?.emailAddresses[0]?.emailAddress || clerkUser?.primaryEmailAddress?.emailAddress}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statItem}>
            <Ionicons name={stat.icon as any} size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.id} style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
                <Ionicons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.menuTitle}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Preferences */}
      <View style={styles.preferencesContainer}>
        <Text style={styles.sectionTitle}>Sở thích</Text>
        <View style={styles.preferencesGrid}>
          {['Biển', 'Văn hóa', 'Ẩm thực', 'Thiên nhiên'].map((preference, index) => (
            <View key={index} style={styles.preferenceChip}>
              <Text style={styles.preferenceText}>{preference}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Recent Trips */}
      <View style={styles.recentTripsContainer}>
        <Text style={styles.sectionTitle}>Chuyến đi gần đây</Text>
        <View style={styles.tripCard}>
          <View style={styles.tripInfo}>
            <Text style={styles.tripTitle}>Đà Nẵng 3 ngày</Text>
            <Text style={styles.tripDate}>15/01/2024 - 17/01/2024</Text>
            <Text style={styles.tripStatus}>Hoàn thành</Text>
          </View>
          <View style={styles.tripRating}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>4.8</Text>
          </View>
        </View>
        
        <View style={styles.tripCard}>
          <View style={styles.tripInfo}>
            <Text style={styles.tripTitle}>Phú Quốc 4 ngày</Text>
            <Text style={styles.tripDate}>20/12/2023 - 23/12/2023</Text>
            <Text style={styles.tripStatus}>Hoàn thành</Text>
          </View>
          <View style={styles.tripRating}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>4.6</Text>
          </View>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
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
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  editButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  statItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  menuContainer: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuTitle: {
    fontSize: 16,
    color: COLORS.text,
  },
  preferencesContainer: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  preferencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  preferenceChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  preferenceText: {
    fontSize: 14,
    color: COLORS.text,
  },
  recentTripsContainer: {
    paddingHorizontal: 20,
    marginBottom: 32,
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
  tripDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  tripStatus: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  tripRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    marginBottom: 40,
  },
  logoutText: {
    fontSize: 16,
    color: '#FF6B6B',
    fontWeight: '600',
    marginLeft: 8,
  },
});
