import { COLORS, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Linking, Platform } from 'react-native';
import { useUser } from '@clerk/clerk-expo';
import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from 'convex/values';
import { useTripStore } from '@/store/useTripStore';

interface BookingItem {
  id: string;
  name: string;
  type: 'hotel' | 'flight' | 'attraction' | 'restaurant';
  location: string;
  price: number;
  image: string;
  description: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

export default function BookingScreen() {
  const router = useRouter();
  const { user: clerkUser } = useUser();
  const { currentTrip } = useTripStore();
  const [selectedItems, setSelectedItems] = useState<BookingItem[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'vnpay' | 'momo' | 'bank'>('vnpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    notes: '',
  });

  // Get Convex user
  const convexUser = useQuery(
    api.users.getUser,
    clerkUser ? { clerkId: clerkUser.id } : 'skip'
  );

  // Mutations and actions
  const createBooking = useMutation(api.bookings.createBooking);
  const createPayment = useMutation(api.payments.createPayment);
  const generateVNPayUrl = useAction(api.paymentsActions.generateVNPayUrl);

  // Pre-fill customer info from user
  useEffect(() => {
    if (convexUser && clerkUser) {
      setCustomerInfo(prev => ({
        ...prev,
        name: prev.name || convexUser.name || clerkUser.fullName || '',
        email: prev.email || convexUser.email || clerkUser.primaryEmailAddress?.emailAddress || '',
      }));
    }
  }, [convexUser, clerkUser]);

  const mockBookingItems: BookingItem[] = [
    {
      id: '1',
      name: 'Khách sạn InterContinental Đà Nẵng',
      type: 'hotel',
      location: 'Đà Nẵng',
      price: 2500000,
      image: '🏨',
      description: 'Khách sạn 5 sao với view biển tuyệt đẹp',
      checkIn: '15/01/2024',
      checkOut: '17/01/2024',
      guests: 2,
    },
    {
      id: '2',
      name: 'Vé máy bay VietJet',
      type: 'flight',
      location: 'Hà Nội - Đà Nẵng',
      price: 1200000,
      image: '✈️',
      description: 'Chuyến bay khứ hồi Hà Nội - Đà Nẵng',
    },
    {
      id: '3',
      name: 'Bà Nà Hills',
      type: 'attraction',
      location: 'Đà Nẵng',
      price: 800000,
      image: '🏰',
      description: 'Khu du lịch trên núi với cầu Vàng nổi tiếng',
    },
    {
      id: '4',
      name: 'Nhà hàng Hải Sản Mỹ Khê',
      type: 'restaurant',
      location: 'Đà Nẵng',
      price: 500000,
      image: '🦐',
      description: 'Hải sản tươi ngon với view biển',
    },
  ];

  const paymentMethods = [
    { id: 'vnpay', name: 'VNPAY', icon: '💳', description: 'Thanh toán qua VNPAY' },
    { id: 'momo', name: 'MoMo', icon: '📱', description: 'Ví điện tử MoMo' },
    { id: 'bank', name: 'Chuyển khoản', icon: '🏦', description: 'Chuyển khoản ngân hàng' },
  ];

  const toggleItem = (item: BookingItem) => {
    setSelectedItems(prev => {
      const isSelected = prev.some(selected => selected.id === item.id);
      if (isSelected) {
        return prev.filter(selected => selected.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  const getTotalPrice = () => {
    return selectedItems.reduce((total, item) => total + item.price, 0);
  };

  const handlePayment = () => {
    if (selectedItems.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một dịch vụ để đặt chỗ');
      return;
    }

    if (!customerInfo.name || !customerInfo.email || !customerInfo.phone) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin khách hàng');
      return;
    }

    setShowPaymentModal(true);
  };

  const processPayment = async () => {
    if (!convexUser) {
      Alert.alert('Lỗi', 'Vui lòng đăng nhập để tiếp tục');
      return;
    }

    setIsProcessing(true);
    try {
      const totalPrice = getTotalPrice();

      // Create bookings for each selected item
      const bookingIds: Id<'bookings'>[] = [];
      for (const item of selectedItems) {
        // Parse location (simple parsing, can be improved)
        const locationParts = item.location.split(',');
        const locationName = locationParts[0]?.trim() || item.location;
        const address = item.location;

        // Build booking data - only include tripId if currentTrip exists
        const bookingData: any = {
          userId: convexUser._id,
          type: item.type,
          provider: 'mock', // Mock provider
          externalId: item.id,
          name: item.name,
          description: item.description,
          location: {
            name: locationName,
            address: address,
            coordinates: {
              lat: 0, // Mock coordinates
              lng: 0,
            },
          },
          checkIn: item.checkIn,
          checkOut: item.checkOut,
          guests: item.guests,
          price: item.price,
          currency: 'VND',
        };

        // Only add tripId if currentTrip exists
        if (currentTrip?._id) {
          bookingData.tripId = currentTrip._id;
        }

        const bookingId = await createBooking(bookingData);
        bookingIds.push(bookingId);
      }

      // Create payment for the first booking (or combine all bookings)
      const mainBookingId = bookingIds[0];
      const orderId = `ORDER_${Date.now()}_${mainBookingId}`;
      
      const paymentId = await createPayment({
        bookingId: mainBookingId,
        userId: convexUser._id,
        amount: totalPrice,
        currency: 'VND',
        paymentMethod: paymentMethod,
        status: 'pending',
        externalTransactionId: orderId,
      });

      setShowPaymentModal(false);

      // Process payment based on method
      if (paymentMethod === 'vnpay') {
        // Generate VNPay URL and redirect
        const returnUrl = Platform.OS === 'web' 
          ? `${typeof window !== 'undefined' ? window.location.origin : ''}/payment-callback`
          : 'https://your-app.com/payment-callback'; // Replace with your actual callback URL
        const result = await generateVNPayUrl({
          paymentId,
          returnUrl,
        });

        // Open VNPay payment page
        if (result.paymentUrl) {
          if (Platform.OS === 'web' && typeof window !== 'undefined') {
            window.location.href = result.paymentUrl;
          } else {
            await Linking.openURL(result.paymentUrl);
          }
        }
      } else if (paymentMethod === 'momo' || paymentMethod === 'bank') {
        // For MoMo and Bank Transfer, simulate success (mock)
        // For MoMo and Bank Transfer, update payment status to completed
        // Note: We need to use updatePaymentStatus mutation instead of createPayment
        // For now, we'll redirect to success page and the payment will be marked as completed
        // In production, you would call updatePaymentStatus mutation here
        
        router.push(`/payment-success?bookingId=${mainBookingId}&paymentId=${paymentId}&status=success`);
      }
    } catch (error: any) {
      console.error('Error processing payment:', error);
      Alert.alert('Lỗi', error.message || 'Không thể xử lý thanh toán. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getTypeIcon = (type: BookingItem['type']) => {
    switch (type) {
      case 'hotel': return '🏨';
      case 'flight': return '✈️';
      case 'attraction': return '🏛️';
      case 'restaurant': return '🍽️';
      default: return '📍';
    }
  };

  // TODO: Use this for booking type color coding
  // const getTypeColor = (type: BookingItem['type']) => {
  //   switch (type) {
  //     case 'hotel': return '#4ECDC4';
  //     case 'flight': return '#45B7D1';
  //     case 'attraction': return '#4ADE80';
  //     case 'restaurant': return '#FF6B6B';
  //     default: return COLORS.grey;
  //   }
  // };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Đặt chỗ</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Customer Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Họ và tên *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập họ và tên"
              value={customerInfo.name}
              onChangeText={(text) => setCustomerInfo(prev => ({ ...prev, name: text }))}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập email"
              value={customerInfo.email}
              onChangeText={(text) => setCustomerInfo(prev => ({ ...prev, email: text }))}
              keyboardType="email-address"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Số điện thoại *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập số điện thoại"
              value={customerInfo.phone}
              onChangeText={(text) => setCustomerInfo(prev => ({ ...prev, phone: text }))}
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Ghi chú</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ghi chú thêm (tùy chọn)"
              value={customerInfo.notes}
              onChangeText={(text) => setCustomerInfo(prev => ({ ...prev, notes: text }))}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Booking Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dịch vụ đặt chỗ</Text>
          {mockBookingItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.bookingItem,
                selectedItems.some(selected => selected.id === item.id) && styles.bookingItemSelected
              ]}
              onPress={() => toggleItem(item)}
            >
              <View style={styles.itemHeader}>
                <View style={styles.itemIcon}>
                  <Text style={styles.itemEmoji}>{getTypeIcon(item.type)}</Text>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemLocation}>{item.location}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                  {item.checkIn && (
                    <Text style={styles.itemDate}>
                      {item.checkIn} - {item.checkOut} • {item.guests} người
                    </Text>
                  )}
                </View>
                <View style={styles.itemRight}>
                  <Text style={styles.itemPrice}>
                    {item.price.toLocaleString('vi-VN')} VND
                  </Text>
                  <View style={[
                    styles.checkbox,
                    selectedItems.some(selected => selected.id === item.id) && styles.checkboxSelected
                  ]}>
                    {selectedItems.some(selected => selected.id === item.id) && (
                      <Ionicons name="checkmark" size={16} color={COLORS.white} />
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary */}
        {selectedItems.length > 0 && (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Tổng cộng</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Số dịch vụ:</Text>
              <Text style={styles.summaryValue}>{selectedItems.length}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tổng tiền:</Text>
              <Text style={styles.summaryPrice}>
                {getTotalPrice().toLocaleString('vi-VN')} VND
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.paymentButton,
            selectedItems.length === 0 && styles.paymentButtonDisabled
          ]}
          onPress={handlePayment}
          disabled={selectedItems.length === 0}
        >
          <Text style={styles.paymentButtonText}>
            Thanh toán {getTotalPrice().toLocaleString('vi-VN')} VND
          </Text>
        </TouchableOpacity>
      </View>

      {/* Payment Modal */}
      <Modal visible={showPaymentModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
              <Text style={styles.modalCancel}>Hủy</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Chọn phương thức thanh toán</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.paymentMethods}>
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.paymentMethod,
                    paymentMethod === method.id && styles.paymentMethodSelected
                  ]}
                  onPress={() => setPaymentMethod(method.id as any)}
                >
                  <View style={styles.paymentMethodLeft}>
                    <Text style={styles.paymentMethodIcon}>{method.icon}</Text>
                    <View>
                      <Text style={styles.paymentMethodName}>{method.name}</Text>
                      <Text style={styles.paymentMethodDescription}>{method.description}</Text>
                    </View>
                  </View>
                  <View style={[
                    styles.radioButton,
                    paymentMethod === method.id && styles.radioButtonSelected
                  ]}>
                    {paymentMethod === method.id && (
                      <View style={styles.radioButtonInner} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.paymentSummary}>
              <Text style={styles.paymentSummaryTitle}>Tóm tắt thanh toán</Text>
              {selectedItems.map((item) => (
                <View key={item.id} style={styles.paymentItem}>
                  <Text style={styles.paymentItemName}>{item.name}</Text>
                  <Text style={styles.paymentItemPrice}>
                    {item.price.toLocaleString('vi-VN')} VND
                  </Text>
                </View>
              ))}
              <View style={styles.paymentTotal}>
                <Text style={styles.paymentTotalLabel}>Tổng cộng:</Text>
                <Text style={styles.paymentTotalPrice}>
                  {getTotalPrice().toLocaleString('vi-VN')} VND
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalBottom}>
            <TouchableOpacity style={styles.confirmButton} onPress={processPayment}>
              <Text style={styles.confirmButtonText}>Xác nhận thanh toán</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.OS === 'web' ? SPACING.lg : 60,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  backButton: {
    padding: SPACING.xs,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          opacity: 0.7,
        },
      },
    }),
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    letterSpacing: -0.3,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        outline: 'none',
        transition: 'all 0.2s ease',
        ':focus': {
          borderColor: COLORS.primary,
          boxShadow: `0 0 0 3px ${COLORS.primary}20`,
        },
      },
    }),
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  bookingItem: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
        ':hover': {
          borderColor: COLORS.primaryLight,
          ...SHADOWS.md,
        },
      },
    }),
  },
  bookingItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}10`,
    ...SHADOWS.md,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  itemIcon: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  itemEmoji: {
    fontSize: 24,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    lineHeight: 22,
  },
  itemLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  itemDescription: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  itemDate: {
    fontSize: 12,
    color: COLORS.primary,
  },
  itemRight: {
    alignItems: 'flex-end',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.borderDark,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  checkboxSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...SHADOWS.sm,
  },
  summary: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    letterSpacing: -0.3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  summaryPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  bottomContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingBottom: Platform.OS === 'web' ? SPACING.md : SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    ...SHADOWS.lg,
  },
  paymentButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOWS.md,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: COLORS.primaryDark,
          transform: 'translateY(-1px)',
          ...SHADOWS.lg,
        },
        ':active': {
          transform: 'translateY(0)',
        },
      },
    }),
  },
  paymentButtonDisabled: {
    backgroundColor: COLORS.greyLight,
    opacity: 0.6,
    ...SHADOWS.sm,
  },
  paymentButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.OS === 'web' ? SPACING.lg : 60,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  modalCancel: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  paymentMethods: {
    marginBottom: 24,
  },
  paymentMethod: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          borderColor: COLORS.primaryLight,
          ...SHADOWS.md,
        },
      },
    }),
  },
  paymentMethodSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}10`,
    ...SHADOWS.md,
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  paymentMethodName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  paymentMethodDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.grey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: COLORS.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  paymentSummary: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    marginBottom: SPACING.lg,
  },
  paymentSummaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    letterSpacing: -0.3,
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  paymentItemName: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
  },
  paymentItemPrice: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  paymentTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
  },
  paymentTotalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  paymentTotalPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  modalBottom: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingBottom: Platform.OS === 'web' ? SPACING.md : SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    ...SHADOWS.lg,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOWS.md,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: COLORS.primaryDark,
          transform: 'translateY(-1px)',
          ...SHADOWS.lg,
        },
        ':active': {
          transform: 'translateY(0)',
        },
      },
    }),
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
});
