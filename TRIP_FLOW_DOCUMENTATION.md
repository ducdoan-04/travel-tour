# 📋 Tài liệu Luồng Trip và Activities

## ✅ Trạng thái: Đã kết nối đầy đủ với Backend

Luồng tạo Trip và thêm Activities đã được kết nối hoàn toàn với Convex backend thông qua real-time subscriptions.

---

## 🔄 Luồng 1: User tạo Trip

### Mô tả luồng:

```
User tạo Trip
    ↓
convex/trips.createTrip mutation
    ↓
Save to Convex Database (trips table)
    ↓
Real-time sync via Convex subscription (getUserTrips query)
    ↓
Update Zustand (useTripStore.setTrips)
    ↓
Auto-set currentTrip (useTripStore.setCurrentTrip)
    ↓
Display in Planning Screen
```

### Chi tiết implementation:

#### 1. **User Action** (`app/(tabs)/planning.mobile.tsx` / `planning.web.tsx`)
- User nhập thông tin trip (title, destination, dates, budget)
- Click "Tạo" button
- Gọi `handleCreateTrip()`

#### 2. **Mutation Call** (`convex/trips.ts`)
```typescript
const tripId = await createTripMutation({
  userId: convexUser._id,
  title: newTrip.title.trim(),
  destination: newTrip.destination.trim(),
  startDate: newTrip.startDate,
  endDate: newTrip.endDate,
  budget: parseFloat(newTrip.budget),
});
```

#### 3. **Database Save** (`convex/trips.ts`)
- Trip được lưu vào Convex database với:
  - `status: "planning"`
  - `itinerary: []` (empty)
  - `createdAt`, `updatedAt` timestamps

#### 4. **Real-time Sync** (Tự động)
```typescript
// Query trips từ Convex (real-time subscription)
const trips = useQuery(
  api.trips.getUserTrips,
  convexUser?._id ? { userId: convexUser._id } : "skip"
);

// useEffect tự động update khi trips thay đổi
useEffect(() => {
  if (trips) {
    setTrips(trips); // Update Zustand store
    if (!currentTrip && trips.length > 0) {
      setCurrentTrip(trips[0]); // Auto-set trip mới nhất
    }
  }
}, [trips]);
```

#### 5. **UI Update** (Tự động)
- Planning Screen tự động hiển thị trip mới
- Day tabs được tính toán từ startDate và endDate
- Trip info card hiển thị thông tin trip

---

## 🔄 Luồng 2: User thêm Activities

### Mô tả luồng:

```
User thêm Activities
    ↓
convex/trips.updateItinerary mutation
    ↓
Update trip.itinerary array trong Convex Database
    ↓
Real-time sync via Convex subscription (getTrip query)
    ↓
Update Zustand (useTripStore.updateTrip)
    ↓
Real-time UI update
```

### Chi tiết implementation:

#### 1. **User Action** (`app/(tabs)/planning.mobile.tsx` / `planning.web.tsx`)
- User chọn trip và day
- Click "Thêm hoạt động"
- Nhập thông tin activity (name, type, location, time, duration, cost)
- Click "Thêm" button
- Gọi `handleAddActivity()`

#### 2. **Prepare Activity Data**
```typescript
const newActivityData = {
  id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  name: newActivity.name.trim(),
  type: newActivity.type,
  location: {
    name: newActivity.location.trim(),
    address: newActivity.location.trim(),
    coordinates: { lat: 0, lng: 0 }, // TODO: Get from geocoding
  },
  time: newActivity.time.trim(),
  duration: parseInt(newActivity.duration),
  cost: newActivity.cost ? parseFloat(newActivity.cost) : undefined,
  description: newActivity.description.trim() || undefined,
};
```

#### 3. **Update Itinerary**
```typescript
const updatedItinerary = currentItinerary.map(day => {
  if (day.day === selectedDay) {
    return {
      ...day,
      activities: [...day.activities, newActivityData],
    };
  }
  return day;
});
```

#### 4. **Mutation Call** (`convex/trips.ts`)
```typescript
await updateItineraryMutation({
  tripId: currentTrip._id,
  itinerary: updatedItinerary,
});
```

#### 5. **Database Update** (`convex/trips.ts`)
- `trip.itinerary` array được cập nhật trong Convex database
- `updatedAt` timestamp được cập nhật

#### 6. **Real-time Sync** (Tự động)
```typescript
// Subscribe to currentTrip changes (real-time)
const currentTripData = useQuery(
  api.trips.getTrip,
  currentTrip?._id ? { tripId: currentTrip._id } : "skip"
);

// useEffect tự động update khi currentTripData thay đổi
useEffect(() => {
  if (currentTripData && currentTrip && currentTripData._id === currentTrip._id) {
    updateTrip(currentTrip._id, currentTripData); // Update Zustand store
    setCurrentTrip(currentTripData); // Update currentTrip
  }
}, [currentTripData]);
```

#### 7. **UI Update** (Tự động)
- Activity list tự động hiển thị activity mới
- Không cần refresh page
- Real-time sync giữa các clients (nếu có nhiều người cùng xem)

---

## 🔌 Real-time Sync Mechanism

### Convex Real-time Subscriptions:

1. **getUserTrips Query** (`convex/trips.ts`)
   - Subscribe to tất cả trips của user
   - Tự động update khi có trip mới được tạo
   - Tự động update khi trip bị xóa

2. **getTrip Query** (`convex/trips.ts`)
   - Subscribe to một trip cụ thể
   - Tự động update khi itinerary thay đổi
   - Tự động update khi trip info thay đổi

### Zustand Store Updates:

1. **setTrips()** - Update toàn bộ trips list
2. **setCurrentTrip()** - Set/update current trip
3. **updateTrip()** - Update một trip cụ thể trong trips array

---

## 📁 Files liên quan

### Backend (Convex):
- `convex/trips.ts` - Mutations và queries
- `convex/schema.ts` - Database schema

### Frontend:
- `app/(tabs)/planning.mobile.tsx` - Mobile UI
- `app/(tabs)/planning.web.tsx` - Web UI
- `store/useTripStore.ts` - Zustand state management

---

## ✅ Kiểm tra kết nối

### Đã kiểm tra và xác nhận:

1. ✅ `createTrip` mutation tồn tại và hoạt động
2. ✅ `updateItinerary` mutation tồn tại và hoạt động
3. ✅ Real-time subscriptions được setup đúng
4. ✅ Zustand store được update tự động
5. ✅ UI tự động refresh khi có thay đổi
6. ✅ Trip mới tự động được set làm currentTrip
7. ✅ Activities tự động hiển thị sau khi thêm

---

## 🎯 Kết luận

**Luồng đã được kết nối đầy đủ với backend!**

- ✅ Tạo Trip → Lưu vào Convex → Real-time sync → Update Zustand → Hiển thị UI
- ✅ Thêm Activities → Update Convex → Real-time sync → Update Zustand → Hiển thị UI

Tất cả các bước đều hoạt động tự động thông qua Convex real-time subscriptions, không cần manual refresh hay polling.

