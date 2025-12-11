# Hướng dẫn tích hợp Edit Trip và Bookings

## Đã thực hiện

### 1. Planning Web (`app/(tabs)/planning.web.tsx`)
- ✅ Thêm `updateTripMutation`
- ✅ Thêm query `tripBookings` 
- ✅ Thêm `transformedBookings` với useMemo
- ✅ Thêm state `showEditTrip`, `isEditingTrip`, `editTrip`
- ✅ Thêm `handleEditTrip` function
- ✅ Thêm Edit button trong trip info
- ✅ Thêm Edit Trip Modal
- ✅ Thêm Bookings Section hiển thị bookings
- ✅ Thêm styles: `tripInfoContainer`, `editTripButton`, `bookingsSection`

### 2. Planning Mobile (`app/(tabs)/planning.mobile.tsx`)
- ✅ Thêm `updateTripMutation`
- ✅ Thêm query `tripBookings`
- ✅ Thêm `transformedBookings` với useMemo
- ✅ Thêm state `showEditTrip`, `isEditingTrip`, `editTrip`
- ✅ Thêm `handleEditTrip` function
- ⏳ Cần thêm Edit button và Edit Trip Modal
- ⏳ Cần thêm Bookings Section
- ⏳ Cần thêm styles

## Cần thực hiện tiếp

### Planning Mobile - Thêm Edit Button

Tìm section Trip Info (khoảng line 340-360) và thêm:

```tsx
{currentTrip && (
  <TouchableOpacity 
    style={styles.editTripButton}
    onPress={() => {
      setEditTrip({
        title: currentTrip.title,
        destination: currentTrip.destination,
        startDate: currentTrip.startDate,
        endDate: currentTrip.endDate,
        budget: currentTrip.budget.toString(),
      });
      setShowEditTrip(true);
    }}
  >
    <Ionicons name="pencil-outline" size={18} color={COLORS.primary} />
    <Text style={styles.editTripButtonText}>Chỉnh sửa</Text>
  </TouchableOpacity>
)}
```

### Planning Mobile - Thêm Edit Trip Modal

Thêm sau Create Trip Modal (khoảng line 560):

```tsx
{/* Edit Trip Modal */}
<Modal visible={showEditTrip} animationType="slide" presentationStyle="pageSheet">
  <View style={styles.modalContainer}>
    <View style={styles.modalHeader}>
      <TouchableOpacity onPress={() => setShowEditTrip(false)}>
        <Text style={styles.modalCancel}>Hủy</Text>
      </TouchableOpacity>
      <Text style={styles.modalTitle}>Chỉnh sửa chuyến đi</Text>
      <TouchableOpacity onPress={handleEditTrip} disabled={isEditingTrip}>
        <Text style={[styles.modalSave, isEditingTrip && { opacity: 0.5 }]}>
          {isEditingTrip ? 'Đang lưu...' : 'Lưu'}
        </Text>
      </TouchableOpacity>
    </View>
    
    <ScrollView style={styles.modalContent}>
      {/* Same form fields as Create Trip Modal */}
    </ScrollView>
  </View>
</Modal>
```

### Planning Mobile - Thêm Bookings Section

Thêm sau Activities section (khoảng line 480):

```tsx
{/* Bookings Section */}
{currentTrip && (
  <View style={styles.bookingsSection}>
    <BookingsList bookings={transformedBookings} />
  </View>
)}
```

### Planning Mobile - Thêm Import và Styles

1. Thêm import:
```tsx
import BookingsList from '@/components/trip/bookings-list';
```

2. Thêm styles:
```tsx
editTripButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  marginTop: SPACING.md,
  paddingVertical: SPACING.sm,
  paddingHorizontal: SPACING.md,
  backgroundColor: COLORS.surface,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.border,
},
editTripButtonText: {
  color: COLORS.primary,
  fontWeight: '600',
  fontSize: 14,
},
bookingsSection: {
  marginTop: SPACING.xl,
  marginBottom: SPACING.xl,
  paddingHorizontal: 20,
},
```

## Tích hợp Booking với Trip

### Khi tạo Booking, link với Trip

Trong `app/booking.tsx`, khi tạo booking, cần thêm `tripId`:

```tsx
const bookingData: any = {
  tripId: currentTrip?._id, // Link với trip hiện tại
  userId: convexUser._id,
  // ... other fields
};
```

### Hiển thị Bookings trong Planning

Bookings đã được query và hiển thị qua `BookingsList` component.

## Checklist

- [x] Planning Web - Edit Trip functionality
- [x] Planning Web - Bookings display
- [ ] Planning Mobile - Edit Trip button
- [ ] Planning Mobile - Edit Trip modal
- [ ] Planning Mobile - Bookings display
- [ ] Link booking với trip khi tạo booking

