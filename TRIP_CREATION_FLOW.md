# Trip Creation & Itinerary Update Flow

## Tổng quan luồng

### 1. User tạo Trip

```
User clicks "Tạo chuyến đi"
  ↓
Frontend: handleCreateTrip()
  ↓
Validation (title, destination, dates, budget)
  ↓
Call: createTripMutation(api.trips.createTrip)
  ↓
Backend: convex/trips.createTrip mutation
  - Insert vào trips table
  - Set itinerary: [] (empty)
  - Set status: "planning"
  - Return tripId
  ↓
Frontend: setLastCreatedTripId(tripId)
  ↓
Real-time sync via Convex subscription
  - useQuery(api.trips.getUserTrips) tự động update
  ↓
useEffect detects new trip in trips list
  - Finds trip by lastCreatedTripId
  - Sets it as currentTrip in Zustand store
  ↓
UI updates automatically
  - Planning Screen displays new trip
```

### 2. User thêm Activities

```
User clicks "Thêm hoạt động"
  ↓
Frontend: handleAddActivity()
  ↓
Validation (name, location, time, duration)
  ↓
Create newActivity object
  ↓
Update local itinerary array
  - Add activity to selected day
  ↓
Call: updateItineraryMutation(api.trips.updateItinerary)
  ↓
Backend: convex/trips.updateItinerary mutation
  - Patch trip.itinerary array
  - Update updatedAt timestamp
  ↓
Real-time sync via Convex subscription
  - useQuery(api.trips.getTrip) tự động re-fetch
  ↓
useEffect detects currentTripData change
  - Updates Zustand store via updateTrip()
  - Updates currentTrip state
  ↓
UI updates automatically
  - Activities list displays new activity
```

## Backend (Convex)

### Mutations

1. **createTrip** (`convex/trips.ts`)
   - Input: userId, title, destination, startDate, endDate, budget
   - Output: tripId
   - Creates trip with empty itinerary: []

2. **updateItinerary** (`convex/trips.ts`)
   - Input: tripId, itinerary (array of DayPlan)
   - Updates trip.itinerary array
   - Updates updatedAt timestamp

### Queries

1. **getUserTrips** (`convex/trips.ts`)
   - Input: userId
   - Output: Array of trips (ordered by desc)
   - Used for real-time subscription to all user trips

2. **getTrip** (`convex/trips.ts`)
   - Input: tripId
   - Output: Single trip object
   - Used for real-time subscription to current trip

## Frontend (React)

### Zustand Store (`store/useTripStore.ts`)

```typescript
interface TripState {
  trips: Trip[];
  currentTrip: Trip | null;
  setTrips: (trips: Trip[]) => void;
  setCurrentTrip: (trip: Trip | null) => void;
  addTrip: (trip: Trip) => void;
  updateTrip: (tripId: Id<"trips">, updates: Partial<Trip>) => void;
}
```

### Real-time Sync Logic

1. **Trips List Subscription**
   ```typescript
   const trips = useQuery(
     api.trips.getUserTrips,
     convexUser?._id ? { userId: convexUser._id } : "skip"
   );
   
   useEffect(() => {
     if (trips) {
       setTrips(trips);
       // Auto-select newly created trip
       if (lastCreatedTripId) {
         const newTrip = trips.find(t => t._id === lastCreatedTripId);
         if (newTrip) {
           setCurrentTrip(newTrip);
           setLastCreatedTripId(null);
           return;
         }
       }
       // Default: set first trip if no currentTrip
       if (!currentTrip && trips.length > 0) {
         setCurrentTrip(trips[0]);
       }
     }
   }, [trips, lastCreatedTripId]);
   ```

2. **Current Trip Subscription**
   ```typescript
   const currentTripData = useQuery(
     api.trips.getTrip,
     currentTrip?._id ? { tripId: currentTrip._id } : "skip"
   );
   
   useEffect(() => {
     if (currentTripData && currentTrip && currentTripData._id === currentTrip._id) {
       updateTrip(currentTrip._id, currentTripData);
       setCurrentTrip(currentTripData);
     }
   }, [currentTripData]);
   ```

## Cải tiến đã thực hiện

1. ✅ **Auto-select new trip**: Sau khi tạo trip, trip mới tự động được set làm currentTrip
2. ✅ **Real-time sync**: Zustand store được cập nhật tự động khi có thay đổi từ Convex
3. ✅ **Itinerary updates**: Real-time subscription đảm bảo UI cập nhật ngay khi itinerary thay đổi

## Kiểm tra

### Test Case 1: Tạo Trip mới
1. User tạo trip mới
2. ✅ Trip được lưu vào database
3. ✅ Trip xuất hiện trong trips list (real-time)
4. ✅ Trip mới tự động được set làm currentTrip
5. ✅ Planning Screen hiển thị trip mới

### Test Case 2: Thêm Activity
1. User chọn trip
2. User thêm activity vào một ngày
3. ✅ Activity được lưu vào database
4. ✅ Itinerary được cập nhật (real-time)
5. ✅ UI hiển thị activity mới ngay lập tức

### Test Case 3: Real-time sync
1. User A tạo trip
2. User A thêm activity
3. ✅ User A thấy activity ngay lập tức
4. ✅ Nếu có User B cùng xem trip (shared), User B cũng thấy update real-time

## Lưu ý

- Convex `useQuery` tự động subscribe và re-render khi data thay đổi
- Zustand store được sync với Convex data qua useEffect
- Không cần manual refresh - mọi thay đổi đều real-time

