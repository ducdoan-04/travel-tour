import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  SafeAreaView,
} from 'react-native';
import ImageGallery from '@/components/item/image-gallery';
import PriceBreakdown from '@/components/item/price-breakdown';
import ReviewsSection from '@/components/item/reviews-section';
import AmenitiesList from '@/components/item/amenities-list';
import AvailabilityCalendar from '@/components/item/availability-calendar';
import BookingCTA from '@/components/item/booking-cta';

interface ItemDetailsMobileProps {
  itemId: string;
  itemType: 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport';
}

// Mock data
const getMockItem = (id: string, type: string) => {
  if (type === 'hotel') {
    return {
      id,
      name: 'InterContinental Đà Nẵng',
      location: 'Đà Nẵng, Việt Nam',
      address: '123 Đường Bạch Đằng, Quận Hải Châu, Đà Nẵng',
      price: 2500000,
      rating: 4.5,
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
        'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
      ],
      description: 'Khách sạn 5 sao sang trọng với view biển tuyệt đẹp. Nằm ngay trung tâm thành phố, gần các điểm tham quan nổi tiếng.',
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Parking', 'Air Conditioning'],
      checkIn: '14:00',
      checkOut: '12:00',
    };
  }
  // Default fallback cho các type khác
  return {
    id,
    name: `${type} Item ${id}`,
    location: 'N/A',
    address: 'N/A',
    price: 1000000,
    rating: 4.0,
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'],
    description: `Thông tin chi tiết về ${type} này.`,
    amenities: ['WiFi', 'Parking'],
    checkIn: '14:00',
    checkOut: '12:00',
  };
};

const mockReviews = [
  {
    id: '1',
    userName: 'Nguyễn Văn A',
    rating: 5,
    date: '2 tuần trước',
    comment: 'Khách sạn tuyệt vời, view đẹp, dịch vụ tốt. Sẽ quay lại!',
    helpful: 12,
  },
  {
    id: '2',
    userName: 'Trần Thị B',
    rating: 4,
    date: '1 tháng trước',
    comment: 'Phòng sạch sẽ, nhân viên thân thiện. Giá hơi cao một chút.',
    helpful: 8,
  },
  {
    id: '3',
    userName: 'Lê Văn C',
    rating: 5,
    date: '3 tuần trước',
    comment: 'Trải nghiệm tuyệt vời! Bữa sáng ngon, view biển đẹp.',
    helpful: 15,
  },
];

export default function ItemDetailsMobile({ itemId, itemType }: ItemDetailsMobileProps) {
  const router = useRouter();
  const [item, setItem] = useState<any>(null);

  useEffect(() => {
    const mockItem = getMockItem(itemId, itemType);
    if (mockItem) {
      setItem(mockItem);
    } else {
      // Fallback nếu không tìm thấy item
      setItem({
        id: itemId,
        name: 'Item không tìm thấy',
        location: 'N/A',
        price: 0,
        rating: 0,
        images: [],
        description: 'Không tìm thấy thông tin item.',
        amenities: [],
      });
    }
  }, [itemId, itemType]);

  if (!item) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <ImageGallery images={item.images} />

        <View style={styles.content}>
          {/* Main Info */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{item.name}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} />
                <Text style={styles.location}>{item.location}</Text>
              </View>
              <View style={styles.ratingRow}>
                <View style={styles.stars}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Ionicons
                      key={i}
                      name={i < Math.floor(item.rating) ? 'star' : 'star-outline'}
                      size={18}
                      color={i < item.rating ? '#FFB800' : COLORS.textSecondary}
                    />
                  ))}
                </View>
                <Text style={styles.ratingText}>{item.rating}</Text>
                <Text style={styles.reviewsCount}>({mockReviews.length} đánh giá)</Text>
              </View>
            </View>
          </View>

          <Text style={styles.description}>{item.description}</Text>

          {/* Amenities */}
          {item.amenities && (
            <AmenitiesList amenities={item.amenities} />
          )}

          {/* Price Breakdown */}
          <PriceBreakdown
            basePrice={item.price}
            taxes={item.price * 0.1}
            totalPrice={item.price * 1.1}
            period="mỗi đêm"
          />

          {/* Availability Calendar */}
          <AvailabilityCalendar
            onDateSelect={(date) => console.log('Selected date:', date)}
            minDate={new Date().toISOString().split('T')[0]}
          />

          {/* Reviews */}
          <ReviewsSection
            reviews={mockReviews}
            averageRating={item.rating}
            totalReviews={mockReviews.length}
          />
        </View>
      </ScrollView>

      {/* Booking CTA Fixed Bottom */}
      <BookingCTA
        itemId={itemId}
        itemType={itemType}
        price={item.price}
        onBook={() => router.push(`/booking?itemId=${itemId}&type=${itemType}`)}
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
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  shareButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  location: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  reviewsCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  description: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: 24,
  },
});

