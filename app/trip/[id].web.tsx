import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import TripHeader from '@/components/trip/trip-header';
import DayTimeline, { Day } from '@/components/trip/day-timeline';
import BookingsList from '@/components/trip/bookings-list';
import BudgetBreakdown from '@/components/trip/budget-breakdown';

interface TripDetailsWebProps {
  tripId: string;
}

// Mock trip data
const getMockTripData = (tripId: string) => {
  return {
    id: tripId || 'trip-123',
    title: 'Du lịch Đà Nẵng 3 ngày 2 đêm',
    destination: 'Đà Nẵng, Việt Nam',
    startDate: '2024-01-15',
    endDate: '2024-01-17',
    budget: 10000000,
    status: 'confirmed' as const,
    itinerary: [
      {
        day: 1,
        date: '2024-01-15',
        activities: [
          {
            id: 'act-1',
            name: 'Check-in Khách sạn InterContinental',
            type: 'hotel',
            location: {
              name: 'InterContinental Đà Nẵng',
              address: '123 Đường Bạch Đằng, Quận Hải Châu',
              coordinates: { lat: 16.0479, lng: 108.2208 },
            },
            time: '14:00',
            duration: 60,
            cost: 2500000,
            description: 'Check-in và nghỉ ngơi tại khách sạn 5 sao',
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
            bookingId: 'bk-1',
          },
          {
            id: 'act-2',
            name: 'Tham quan Bà Nà Hills',
            type: 'attraction',
            location: {
              name: 'Bà Nà Hills',
              address: 'Hòa Ninh, Hòa Vang, Đà Nẵng',
              coordinates: { lat: 15.9967, lng: 107.9994 },
            },
            time: '16:00',
            duration: 240,
            cost: 800000,
            description: 'Tham quan khu du lịch Bà Nà Hills, cáp treo, chụp ảnh',
          },
        ],
      },
      {
        day: 2,
        date: '2024-01-16',
        activities: [
          {
            id: 'act-3',
            name: 'Tham quan Cầu Vàng',
            type: 'attraction',
            location: {
              name: 'Cầu Vàng',
              address: 'Bà Nà Hills, Đà Nẵng',
              coordinates: { lat: 15.9967, lng: 107.9994 },
            },
            time: '09:00',
            duration: 120,
            cost: 0,
            description: 'Chụp ảnh tại Cầu Vàng nổi tiếng',
          },
          {
            id: 'act-4',
            name: 'Ăn trưa tại nhà hàng',
            type: 'restaurant',
            location: {
              name: 'Nhà hàng La Maison 1888',
              address: 'InterContinental Đà Nẵng',
              coordinates: { lat: 16.0479, lng: 108.2208 },
            },
            time: '12:00',
            duration: 90,
            cost: 500000,
            description: 'Thưởng thức ẩm thực Pháp',
          },
          {
            id: 'act-5',
            name: 'Tắm biển Mỹ Khê',
            type: 'activity',
            location: {
              name: 'Bãi biển Mỹ Khê',
              address: 'Phường Phước Mỹ, Sơn Trà, Đà Nẵng',
              coordinates: { lat: 16.0569, lng: 108.2411 },
            },
            time: '15:00',
            duration: 180,
            cost: 0,
            description: 'Tắm biển và thư giãn',
          },
        ],
      },
      {
        day: 3,
        date: '2024-01-17',
        activities: [
          {
            id: 'act-6',
            name: 'Check-out và về',
            type: 'transport',
            location: {
              name: 'InterContinental Đà Nẵng',
              address: '123 Đường Bạch Đằng',
              coordinates: { lat: 16.0479, lng: 108.2208 },
            },
            time: '12:00',
            duration: 30,
            cost: 0,
            description: 'Check-out và di chuyển về sân bay',
          },
        ],
      },
    ] as Day[],
    bookings: [
      {
        id: 'bk-1',
        name: 'InterContinental Đà Nẵng',
        type: 'hotel' as const,
        location: 'Đà Nẵng, Việt Nam',
        price: 5000000,
        status: 'confirmed' as const,
        checkIn: '15/01/2024',
        checkOut: '17/01/2024',
        paymentMethod: 'VNPay',
      },
    ],
    budgetCategories: [
      {
        category: 'Khách sạn',
        planned: 5000000,
        actual: 5000000,
        icon: '🏨',
      },
      {
        category: 'Ăn uống',
        planned: 2000000,
        actual: 1500000,
        icon: '🍽️',
      },
      {
        category: 'Tham quan',
        planned: 1500000,
        actual: 800000,
        icon: '🏛️',
      },
      {
        category: 'Di chuyển',
        planned: 1000000,
        actual: 1200000,
        icon: '🚗',
      },
      {
        category: 'Khác',
        planned: 500000,
        actual: 300000,
        icon: '🎯',
      },
    ],
  };
};

export default function TripDetailsWeb({ tripId }: TripDetailsWebProps) {
  const router = useRouter();
  const tripData = getMockTripData(tripId);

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

  const handleEdit = () => {
    // Navigate to edit trip page
    router.push(`/trip/${tripId}/edit`);
  };

  const handleDelete = () => {
    Alert.alert(
      'Xóa chuyến đi',
      'Bạn có chắc chắn muốn xóa chuyến đi này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            // Delete trip logic
            router.back();
          },
        },
      ]
    );
  };

  const handleShare = () => {
    // Share trip logic
    Alert.alert('Chia sẻ', 'Tính năng chia sẻ đang được phát triển');
  };

  const totalSpent = tripData.budgetCategories.reduce(
    (sum, cat) => sum + cat.actual,
    0
  );

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <View style={styles.topNavContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.topNavTitle}>
            <Text style={styles.topNavTitleText}>Chi tiết chuyến đi</Text>
          </View>
          <View style={styles.topNavActions} />
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Trip Header */}
          <TripHeader
            title={tripData.title}
            destination={tripData.destination}
            startDate={tripData.startDate}
            endDate={tripData.endDate}
            budget={tripData.budget}
            status={tripData.status}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onShare={handleShare}
          />

          {/* Day Timeline */}
          <DayTimeline days={tripData.itinerary} />

          {/* Bookings List */}
          <BookingsList bookings={tripData.bookings} />

          {/* Budget Breakdown */}
          <BudgetBreakdown
            totalBudget={tripData.budget}
            totalSpent={totalSpent}
            categories={tripData.budgetCategories}
          />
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
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
  },
});

