import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
import BookingCard from '@/components/bookings/booking-card';
import FilterBar from '@/components/bookings/filter-bar';
import BookingDetailsModal from '@/components/bookings/booking-details-modal';
import EmptyState from '@/components/trip/empty-state';

interface Booking {
  id: string;
  name: string;
  type: 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';
  location: string;
  price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  paymentMethod?: string;
  paymentId?: string;
  bookingDate?: string;
  tripId?: string;
  image?: string;
  description?: string;
}

// Mock bookings data (same as web)
const getMockBookings = (): Booking[] => {
  return [
    {
      id: 'bk-1',
      name: 'InterContinental Đà Nẵng',
      type: 'hotel',
      location: 'Đà Nẵng, Việt Nam',
      price: 5000000,
      status: 'confirmed',
      checkIn: '15/01/2024',
      checkOut: '17/01/2024',
      guests: 2,
      paymentMethod: 'VNPay',
      paymentId: 'VN123456789',
      bookingDate: new Date(Date.now() - 86400000 * 10).toISOString(),
      tripId: 'trip-1',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      description: 'Khách sạn 5 sao với view biển tuyệt đẹp',
    },
    {
      id: 'bk-2',
      name: 'Vé máy bay VietJet Air',
      type: 'flight',
      location: 'Hà Nội - Đà Nẵng',
      price: 1200000,
      status: 'confirmed',
      checkIn: '15/01/2024',
      paymentMethod: 'VNPay',
      paymentId: 'VN987654321',
      bookingDate: new Date(Date.now() - 86400000 * 12).toISOString(),
      tripId: 'trip-1',
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800',
    },
    {
      id: 'bk-3',
      name: 'Bà Nà Hills Ticket',
      type: 'attraction',
      location: 'Bà Nà Hills, Đà Nẵng',
      price: 800000,
      status: 'pending',
      paymentMethod: 'VNPay',
      bookingDate: new Date(Date.now() - 86400000 * 2).toISOString(),
      tripId: 'trip-1',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    },
    {
      id: 'bk-4',
      name: 'Nhà hàng La Maison 1888',
      type: 'restaurant',
      location: 'InterContinental Đà Nẵng',
      price: 500000,
      status: 'completed',
      guests: 2,
      paymentMethod: 'VNPay',
      bookingDate: new Date(Date.now() - 86400000 * 5).toISOString(),
      tripId: 'trip-1',
    },
    {
      id: 'bk-5',
      name: 'Taxi sân bay',
      type: 'transport',
      location: 'Sân bay Đà Nẵng',
      price: 200000,
      status: 'cancelled',
      paymentMethod: 'VNPay',
      bookingDate: new Date(Date.now() - 86400000 * 8).toISOString(),
    },
    {
      id: 'bk-6',
      name: 'Khách sạn Grand Plaza Hà Nội',
      type: 'hotel',
      location: 'Hà Nội, Việt Nam',
      price: 3000000,
      status: 'confirmed',
      checkIn: '10/02/2024',
      checkOut: '15/02/2024',
      guests: 2,
      paymentMethod: 'MoMo',
      paymentId: 'MM456789123',
      bookingDate: new Date(Date.now() - 86400000 * 1).toISOString(),
      tripId: 'trip-2',
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    },
  ];
};

export default function MyBookingsMobile() {
  const router = useRouter();
  const [bookings] = useState<Booking[]>(getMockBookings());
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>(bookings);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Filter bookings
  const handleFilterChange = (filters: {
    status?: Booking['status'];
    type?: Booking['type'];
  }) => {
    let filtered = [...bookings];
    if (filters.status) {
      filtered = filtered.filter((b) => b.status === filters.status);
    }
    if (filters.type) {
      filtered = filtered.filter((b) => b.type === filters.type);
    }
    setFilteredBookings(filtered);
  };

  // Sort bookings by date (newest first)
  const sortedBookings = useMemo(() => {
    return [...filteredBookings].sort((a, b) => {
      const dateA = a.bookingDate ? new Date(a.bookingDate).getTime() : 0;
      const dateB = b.bookingDate ? new Date(b.bookingDate).getTime() : 0;
      return dateB - dateA;
    });
  }, [filteredBookings]);

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const handleCancel = (booking: Booking) => {
    Alert.alert(
      'Hủy đặt chỗ',
      `Bạn có chắc chắn muốn hủy đặt chỗ "${booking.name}"?`,
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy đặt chỗ',
          style: 'destructive',
          onPress: () => {
            setFilteredBookings((prev) =>
              prev.map((b) =>
                b.id === booking.id ? { ...b, status: 'cancelled' as const } : b
              )
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đặt chỗ của tôi</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Filters */}
          <FilterBar onFilterChange={handleFilterChange} />

          {/* Bookings List */}
          {sortedBookings.length === 0 ? (
            <EmptyState
              title="Chưa có đặt chỗ nào"
              message="Các đặt chỗ của bạn sẽ hiển thị ở đây"
              actionLabel="Khám phá ngay"
              onAction={() => router.push('/(tabs)/explore')}
            />
          ) : (
            <View style={styles.bookingsList}>
              {sortedBookings.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onViewDetails={handleViewDetails}
                  onCancel={handleCancel}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Booking Details Modal */}
      <BookingDetailsModal
        visible={showDetailsModal}
        booking={selectedBooking}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedBooking(null);
        }}
        onCancel={handleCancel}
      />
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
  bookingsList: {
    gap: 16,
  },
});

