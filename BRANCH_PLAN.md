# 🌳 Kế Hoạch Phân Chia Branch

## 📋 Tổng Quan

**Chiến lược**: Làm UI trước (`ui/...`), sau đó mới làm features (`feat/...`)

**Lý do**:
- UI có thể làm độc lập với mock data
- Dễ review và test UI trước khi tích hợp backend
- Frontend và backend có thể làm song song sau khi UI xong
- Giảm conflict khi merge

---

## 🎯 Chiến Lược API & Booking

### **APIs Sử Dụng:**
- ✅ **OpenWeatherMap API** - Lấy weather data (free tier)
- ✅ **Amadeus API** - Search hotels/flights (free tier, chỉ search)
- ⚠️ **TripAdvisor API** - Optional, có thể dùng mock data

### **Booking Strategy (Mock Booking - Khuyến nghị):**
```
Flow:
1. User chọn hotel/flight/attraction
2. Điền form booking
3. Thanh toán (VNPay test mode)
4. Lưu booking vào database (status: "confirmed")
5. Hiển thị confirmation (như đã book thật)

Ưu điểm:
✅ Đơn giản, dễ implement
✅ Không cần upgrade API
✅ Đủ để demo bài tập lớn
✅ Sinh viên làm được

Lưu ý:
- Booking chỉ là mock (lưu trong database)
- Không có booking thật với provider
- Đủ để demo và chấm điểm
```

---

## ✅ Các Branch UI Đã Hoàn Thành

1. ✅ `ui/home-page` - Home dashboard
2. ✅ `ui/explore-page` - Explore/Search screen
3. ✅ `ui/planning-page` - Trip planning screen
4. ✅ `ui/profile-page` - Profile screen

---

## 🎯 Các Branch UI Cần Làm Tiếp (Priority Order)

### 🔴 **PHASE 1: Core UI Pages (Ưu tiên cao - 2-3 tuần)**

#### 1. `ui/ai-chat-page` ⚠️ **QUAN TRỌNG NHẤT**
- **Mô tả**: AI Chat tab - feature chính của app
- **Files cần tạo**:
  - `app/(tabs)/ai-chat.tsx` (wrapper)
  - `app/(tabs)/ai-chat.web.tsx`
  - `app/(tabs)/ai-chat.mobile.tsx`
- **Components cần tạo**:
  - `components/ai/chat-message.tsx` - Message bubble
  - `components/ai/recommendation-card.tsx` - Recommendation card
  - `components/ai/quick-actions.tsx` - Quick action buttons
  - `components/ai/conversation-list.tsx` - Conversation history sidebar
  - `components/ai/quick-suggestions.tsx` - Quick suggestion chips
- **Tính năng UI**:
  - Chat interface với input field
  - Message list (user + AI messages)
  - Typing indicator
  - Recommendation cards grid
  - Quick actions below AI responses
  - Conversation history (sidebar web, modal mobile)
  - Empty state với quick suggestions
- **Mock data**: 
  - Mock conversations
  - Mock recommendations
  - Mock AI responses
- **Thời gian ước tính**: 5-7 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 2. `ui/item-details-page`
- **Mô tả**: Chi tiết item (hotel, flight, attraction, restaurant, transport)
- **Files cần tạo**:
  - `app/item-details.tsx`
  - `app/item-details.web.tsx` (optional)
  - `app/item-details.mobile.tsx` (optional)
- **Components cần tạo**:
  - `components/item/image-gallery.tsx` - Image carousel
  - `components/item/price-breakdown.tsx` - Price details
  - `components/item/reviews-section.tsx` - Reviews & ratings
  - `components/item/amenities-list.tsx` - Amenities chips
  - `components/item/availability-calendar.tsx` - Calendar picker
  - `components/item/booking-cta.tsx` - Booking buttons
- **Tính năng UI**:
  - Image gallery/carousel
  - Item info (name, location, description)
  - Price breakdown
  - Reviews & ratings display
  - Amenities list
  - Availability calendar (mock)
  - Map view (optional, mock)
  - Share button
  - "Đặt ngay", "Lưu vào favorites" buttons
- **Mock data**: 
  - Mock item details (hotel, flight, attraction)
  - Mock reviews
  - Mock availability
- **Thời gian ước tính**: 4-5 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 3. `ui/payment-success-page`
- **Mô tả**: Payment success screen sau khi thanh toán
- **Files cần tạo**:
  - `app/payment-success.tsx`
  - `app/payment-success.web.tsx` (optional)
  - `app/payment-success.mobile.tsx` (optional)
- **Components cần tạo**:
  - `components/payment/success-icon.tsx` - Success animation
  - `components/payment/booking-summary.tsx` - Booking details card
  - `components/payment/navigation-actions.tsx` - Action buttons
- **Tính năng UI**:
  - Success message với icon/animation
  - Booking confirmation number
  - Booking summary card
  - Payment details
  - Navigation buttons: "Xem chuyến đi", "Về trang chủ", "Đặt thêm"
- **Mock data**: 
  - Mock booking data
  - Mock payment data
- **Thời gian ước tính**: 2-3 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 4. `ui/trip-details-page`
- **Mô tả**: Chi tiết một chuyến đi cụ thể
- **Files cần tạo**:
  - `app/trip/[id].tsx` (dynamic route)
  - `app/trip/[id].web.tsx` (optional)
  - `app/trip/[id].mobile.tsx` (optional)
- **Components cần tạo**:
  - `components/trip/trip-header.tsx` - Trip info header
  - `components/trip/day-timeline.tsx` - Day-by-day timeline
  - `components/trip/activity-card.tsx` - Activity card
  - `components/trip/bookings-list.tsx` - Linked bookings
  - `components/trip/budget-breakdown.tsx` - Budget tracking
  - `components/trip/map-view.tsx` - Map với activities (optional)
- **Tính năng UI**:
  - Trip header (title, destination, dates, budget)
  - Day tabs
  - Activities timeline per day
  - Bookings list
  - Budget breakdown (planned vs actual - mock)
  - Map view với markers (optional, mock)
  - Edit/Delete trip buttons
- **Mock data**: 
  - Mock trip data
  - Mock itinerary
  - Mock bookings
- **Thời gian ước tính**: 4-5 ngày
- **Dependencies**: Không (chỉ UI)

---

### 🟡 **PHASE 2: Profile Sub-pages (Ưu tiên trung - 2 tuần)**

#### 5. `ui/my-trips-page`
- **Mô tả**: Danh sách tất cả trips của user
- **Files cần tạo**:
  - `app/(tabs)/my-trips.tsx` hoặc `app/my-trips.tsx`
  - `app/(tabs)/my-trips.web.tsx`
  - `app/(tabs)/my-trips.mobile.tsx`
- **Components cần tạo**:
  - `components/trips/trip-card.tsx` - Trip card với status badge
  - `components/trips/filter-bar.tsx` - Filter dropdown
  - `components/trips/sort-options.tsx` - Sort dropdown
  - `components/trips/empty-state.tsx` - Empty state
- **Tính năng UI**:
  - Trip cards grid/list
  - Filter by status (planning, confirmed, ongoing, completed, cancelled)
  - Sort by date, name, destination
  - Search trips
  - Empty state
  - "Tạo chuyến đi mới" button
- **Mock data**: 
  - Mock trips với các status khác nhau
- **Thời gian ước tính**: 3-4 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 6. `ui/my-bookings-page`
- **Mô tả**: Danh sách tất cả bookings của user
- **Files cần tạo**:
  - `app/(tabs)/my-bookings.tsx` hoặc `app/my-bookings.tsx`
  - `app/(tabs)/my-bookings.web.tsx`
  - `app/(tabs)/my-bookings.mobile.tsx`
- **Components cần tạo**:
  - `components/bookings/booking-card.tsx` - Booking card với status badge
  - `components/bookings/filter-bar.tsx` - Filter by status & type
  - `components/bookings/booking-details-modal.tsx` - Booking details modal
- **Tính năng UI**:
  - Booking cards grid/list
  - Filter by status (pending, confirmed, cancelled, completed)
  - Filter by type (hotel, flight, attraction, etc.)
  - Sort by date, amount
  - Search bookings
  - Booking details modal
  - Cancel booking button (mock)
  - Link to trip (nếu có)
- **Mock data**: 
  - Mock bookings với các status & type khác nhau
- **Thời gian ước tính**: 3-4 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 7. `ui/favorites-page`
- **Mô tả**: Danh sách items đã lưu
- **Files cần tạo**:
  - `app/(tabs)/favorites.tsx` hoặc `app/favorites.tsx`
  - `app/(tabs)/favorites.web.tsx`
  - `app/(tabs)/favorites.mobile.tsx`
- **Components cần tạo**:
  - `components/favorites/favorite-item-card.tsx` - Favorite item card
  - `components/favorites/category-tabs.tsx` - Category tabs (hotels, attractions, etc.)
- **Tính năng UI**:
  - Favorite items grid/list
  - Filter by type (hotels, attractions, restaurants, etc.)
  - Remove from favorites button
  - Quick actions: "Đặt ngay", "Thêm vào chuyến đi"
  - Empty state
- **Mock data**: 
  - Mock favorite items
- **Thời gian ước tính**: 2-3 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 8. `ui/settings-page`
- **Mô tả**: Cài đặt user preferences
- **Files cần tạo**:
  - `app/(tabs)/settings.tsx` hoặc `app/settings.tsx`
  - `app/(tabs)/settings.web.tsx`
  - `app/(tabs)/settings.mobile.tsx`
- **Components cần tạo**:
  - `components/settings/profile-form.tsx` - Edit profile form
  - `components/settings/preferences-section.tsx` - Preferences toggles/chips
  - `components/settings/notifications-section.tsx` - Notification settings
  - `components/settings/language-currency.tsx` - Language & currency selectors
  - `components/settings/privacy-section.tsx` - Privacy toggles
- **Tính năng UI**:
  - Edit profile form (name, avatar upload)
  - Preferences chips (interests)
  - Notification toggles
  - Language selector
  - Currency selector
  - Privacy toggles
  - Delete account button (optional)
  - Logout button
- **Mock data**: 
  - Mock user preferences
- **Thời gian ước tính**: 3-4 ngày
- **Dependencies**: Không (chỉ UI)

---

### 🟢 **PHASE 3: Supporting UI (Ưu tiên thấp - 1 tuần)**

#### 9. `ui/itinerary-preview-modal`
- **Mô tả**: Preview itinerary được AI generate (có thể là modal)
- **Files cần tạo**:
  - `components/ai/itinerary-preview-modal.tsx` (modal component)
- **Components cần tạo**:
  - `components/ai/itinerary-day-tab.tsx` - Day tab
  - `components/ai/itinerary-activity-item.tsx` - Activity item (draggable)
  - `components/ai/itinerary-summary.tsx` - Cost summary
- **Tính năng UI**:
  - Day tabs
  - Activities list per day
  - Edit activity (inline hoặc modal)
  - Drag & drop reorder (optional)
  - Add/remove activities
  - Estimated cost display
  - Save to trip button
- **Mock data**: 
  - Mock AI-generated itinerary
- **Thời gian ước tính**: 3-4 ngày
- **Dependencies**: Không (chỉ UI)

---

#### 10. `ui/payment-callback-page`
- **Mô tả**: Payment callback handler (VNPay redirect)
- **Files cần tạo**:
  - `app/payment-callback.tsx` hoặc `app/payment/vnpay-callback.tsx`
- **Tính năng UI**:
  - Loading spinner
  - Success/Error message
  - Redirect to payment-success hoặc error page
- **Thời gian ước tính**: 1-2 ngày
- **Dependencies**: Không (chỉ UI, logic sẽ làm ở feat/)

---

#### 11. `ui/email-verification-page`
- **Mô tả**: Email verification screen
- **Files cần tạo**:
  - `app/(auth)/verify-email.tsx`
- **Tính năng UI**:
  - Code input (6 digits)
  - Resend button
  - Timer countdown
  - Error message
- **Thời gian ước tính**: 1-2 ngày
- **Dependencies**: Không (chỉ UI)

---

## 🚀 Các Branch Feature Cần Làm Sau (Sau khi UI xong)

### 🔴 **PHASE 4: Core Features (Ưu tiên cao - 3-4 tuần)**

#### 1. `feat/ai-chat-backend`
- **Mô tả**: Backend logic cho AI Chat
- **Files cần tạo/modify**:
  - `convex/ai.ts` - AI actions, queries, mutations
  - `services/aiService.ts` - AI service integration
  - `store/useAIChatStore.ts` - State management
- **Tính năng**:
  - AI service integration (OpenAI/Anthropic)
  - Send message action
  - Generate itinerary action
  - Conversation management
  - Recommendation extraction
  - Real-time updates
- **Thời gian ước tính**: 7-10 ngày
- **Dependencies**: `ui/ai-chat-page` đã merge vào dev

---

#### 2. `feat/item-details-integration`
- **Mô tả**: Tích hợp API cho item details
- **Files cần tạo/modify**:
  - `convex/items.ts` - Item queries
  - `services/apiService.ts` - API calls cho item details
  - Connect UI với real data
- **Tính năng**:
  - Fetch item details từ **Amadeus API** (hotels/flights) hoặc **mock data**
  - Fetch weather từ **OpenWeatherMap API**
  - Fetch reviews từ mock data (hoặc TripAdvisor nếu có)
  - Fetch availability (mock)
  - Add to favorites mutation
- **Thời gian ước tính**: 3-5 ngày
- **Dependencies**: `ui/item-details-page` đã merge vào dev

---

#### 3. `feat/payment-integration`
- **Mô tả**: Tích hợp payment system với **Mock Booking**
- **Files cần tạo/modify**:
  - `convex/payments.ts` - Payment mutations, webhooks
  - `services/paymentService.ts` - VNPay integration (test mode)
  - `app/payment-callback.tsx` - Callback handler logic
  - `convex/bookings.ts` - Update booking mutations
- **Tính năng**:
  - Create payment (VNPay test mode)
  - Payment webhook handler
  - **Mock booking**: Lưu booking vào database (status: "confirmed")
  - Update booking status sau payment
  - Payment success/failure handling
  - **Lưu ý**: Booking chỉ là mock (lưu trong database), không có booking thật với provider
- **Thời gian ước tính**: 5-7 ngày
- **Dependencies**: `ui/payment-success-page`, `ui/payment-callback-page` đã merge vào dev

---

#### 4. `feat/trip-details-integration`
- **Mô tả**: Tích hợp trip details với real data
- **Files cần tạo/modify**:
  - `convex/trips.ts` - Trip queries (getTripById)
  - Connect UI với real trip data
  - Map integration (optional)
- **Tính năng**:
  - Fetch trip details
  - Fetch itinerary
  - Fetch linked bookings
  - Budget tracking (real calculation)
  - Map view với real locations (optional)
- **Thời gian ước tính**: 3-5 ngày
- **Dependencies**: `ui/trip-details-page` đã merge vào dev

---

### 🟡 **PHASE 5: Profile Features (Ưu tiên trung - 2 tuần)**

#### 5. `feat/my-trips-integration`
- **Mô tả**: Tích hợp my trips với real data
- **Files cần tạo/modify**:
  - `convex/trips.ts` - getUserTrips query (có thể đã có)
  - Connect UI với real data
  - Filter & sort logic
- **Tính năng**:
  - Fetch user trips
  - Filter by status
  - Sort functionality
  - Search trips
- **Thời gian ước tính**: 2-3 ngày
- **Dependencies**: `ui/my-trips-page` đã merge vào dev

---

#### 6. `feat/my-bookings-integration`
- **Mô tả**: Tích hợp my bookings với real data
- **Files cần tạo/modify**:
  - `convex/bookings.ts` - getUserBookings query
  - Cancel booking mutation
  - Connect UI với real data
- **Tính năng**:
  - Fetch user bookings
  - Filter by status & type
  - Cancel booking
  - Booking details
- **Thời gian ước tính**: 3-4 ngày
- **Dependencies**: `ui/my-bookings-page` đã merge vào dev

---

#### 7. `feat/favorites-integration`
- **Mô tả**: Tích hợp favorites với real data
- **Files cần tạo/modify**:
  - `convex/favorites.ts` - Favorites mutations, queries
  - Connect UI với real data
- **Tính năng**:
  - Add to favorites
  - Remove from favorites
  - Fetch favorites
  - Quick actions (book, add to trip)
- **Thời gian ước tính**: 2-3 ngày
- **Dependencies**: `ui/favorites-page` đã merge vào dev

---

#### 8. `feat/settings-integration`
- **Mô tả**: Tích hợp settings với real data
- **Files cần tạo/modify**:
  - `convex/users.ts` - updatePreferences, updateUserName mutations
  - Connect UI với real data
  - Clerk integration (logout, delete account)
- **Tính năng**:
  - Update profile
  - Update preferences
  - Update notification settings
  - Language & currency settings
  - Privacy settings
  - Logout
  - Delete account (optional)
- **Thời gian ước tính**: 3-4 ngày
- **Dependencies**: `ui/settings-page` đã merge vào dev

---

## 📅 Timeline Ước Tính

### **Phase 1: Core UI Pages** (2-3 tuần)
- Week 1: `ui/ai-chat-page`, `ui/item-details-page`
- Week 2: `ui/payment-success-page`, `ui/trip-details-page`
- Week 3: Review & polish

### **Phase 2: Profile Sub-pages** (2 tuần)
- Week 1: `ui/my-trips-page`, `ui/my-bookings-page`
- Week 2: `ui/favorites-page`, `ui/settings-page`

### **Phase 3: Supporting UI** (1 tuần)
- Week 1: `ui/itinerary-preview-modal`, `ui/payment-callback-page`, `ui/email-verification-page`

### **Phase 4: Core Features** (3-4 tuần)
- Week 1: `feat/ai-chat-backend`
- Week 2: `feat/item-details-integration`, `feat/payment-integration`
- Week 3: `feat/trip-details-integration`
- Week 4: Testing & integration

### **Phase 5: Profile Features** (2 tuần)
- Week 1: `feat/my-trips-integration`, `feat/my-bookings-integration`
- Week 2: `feat/favorites-integration`, `feat/settings-integration`

**Tổng thời gian ước tính**: 10-12 tuần

---

## 🔄 Workflow Chi Tiết

### Bước 1: Tạo UI Branch
```bash
# Đảm bảo dev đã update
git checkout dev
git pull origin dev

# Tạo UI branch
git checkout -b ui/ai-chat-page

# Push lên remote
git push -u origin ui/ai-chat-page
```

### Bước 2: Làm UI với Mock Data
- Tạo components
- Tạo pages với mock data
- Style & responsive
- Test UI/UX

### Bước 3: Commit & Push
```bash
git add .
git commit -m "ui(ai-chat): add AI chat page with mock data"
git push origin ui/ai-chat-page
```

### Bước 4: Tạo Pull Request
- Base: `dev`
- Compare: `ui/ai-chat-page`
- Title: `ui(ai-chat): Add AI Chat page UI`
- Description: Mô tả UI, screenshots, components created

### Bước 5: Review & Merge
- Code review
- UI/UX review
- Merge vào `dev`
- Delete branch

### Bước 6: Tạo Feature Branch (Sau khi UI merge)
```bash
git checkout dev
git pull origin dev
git checkout -b feat/ai-chat-backend

# Implement backend logic
# Connect UI với real data
# Test integration

git add .
git commit -m "feat(ai-chat): integrate AI service with chat UI"
git push origin feat/ai-chat-backend

# Create PR: feat/ai-chat-backend → dev
```

---

## 📝 Commit Message Convention

### UI Branches
```
ui(ai-chat): add chat message component
ui(item-details): add image gallery component
ui(payment-success): add success screen UI
```

### Feature Branches
```
feat(ai-chat): integrate OpenAI API
feat(payment): add VNPay integration
feat(trips): add trip details query
```

---

## ✅ Checklist Trước Khi Merge UI Branch

- [ ] UI components đã hoàn thành
- [ ] Mock data đã được setup
- [ ] Responsive design (web & mobile)
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] UI/UX đã được review
- [ ] Screenshots đã được thêm vào PR
- [ ] Documentation đã được update (nếu cần)

---

## ✅ Checklist Trước Khi Merge Feature Branch

- [ ] Backend logic đã hoàn thành
- [ ] UI đã được connect với real data
- [ ] Error handling đã được implement
- [ ] Loading states đã được thêm
- [ ] Tests đã pass (nếu có)
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Integration đã được test
- [ ] Documentation đã được update

---

## 🎯 Recommendation

**Bắt đầu với Phase 1, đặc biệt là:**
1. `ui/ai-chat-page` - Feature chính, cần làm đầu tiên
2. `ui/item-details-page` - Cần cho booking flow
3. `ui/payment-success-page` - Hoàn thiện payment flow
4. `ui/trip-details-page` - Cần để xem chi tiết trip

Sau đó làm Phase 2, rồi mới bắt đầu Phase 4 (features).

---

*Tài liệu này mô tả chi tiết kế hoạch phân chia branch cho Travel Tour App.*

