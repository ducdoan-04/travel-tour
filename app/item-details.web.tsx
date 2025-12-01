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
  Platform,
} from 'react-native';
import ImageGallery from '@/components/item/image-gallery';
import PriceBreakdown from '@/components/item/price-breakdown';
import ReviewsSection from '@/components/item/reviews-section';
import AmenitiesList from '@/components/item/amenities-list';
import AvailabilityCalendar from '@/components/item/availability-calendar';
import BookingCTA from '@/components/item/booking-cta';

interface ItemDetailsWebProps {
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

export default function ItemDetailsWeb({ itemId, itemType }: ItemDetailsWebProps) {
  const router = useRouter();
  const [item, setItem] = useState<any>(null);

  useEffect(() => {
    console.log('ItemDetailsWeb useEffect:', { itemId, itemType });
    const mockItem = getMockItem(itemId, itemType);
    console.log('Mock item:', mockItem);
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

  // Remove input focus outline on web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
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

  if (!item) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ fontSize: 16, color: COLORS.text }}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <View style={styles.topNavContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.topNavTitle}>
            <Text style={styles.topNavTitleText}>Chi tiết</Text>
          </View>
          <View style={styles.topNavActions} />
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Image Gallery */}
          <ImageGallery images={item.images} />

          {/* Main Info */}
          <View style={styles.mainInfo}>
            <View style={styles.infoSection}>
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

            {/* Booking CTA Sidebar */}
            <View style={styles.sidebar}>
              <BookingCTA
                itemId={itemId}
                itemType={itemType}
                price={item.price}
                onBook={() => router.push(`/booking?itemId=${itemId}&type=${itemType}`)}
              />
            </View>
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
    maxWidth: 1400,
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
    flexDirection: 'row',
    gap: 8,
  },
  topNavButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    maxWidth: 1400,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
  },
  mainInfo: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 24,
  },
  infoSection: {
    flex: 1,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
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
    fontSize: 16,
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
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: 24,
  },
  sidebar: {
    width: 380,
    position: 'sticky',
    top: 100,
    height: 'fit-content',
  },
});

