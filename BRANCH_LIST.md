# 📋 Danh Sách Branch Cần Làm

## 🎯 Chiến Lược
- **APIs**: OpenWeatherMap (weather), Amadeus (search only), Mock data cho hotels/flights/attractions
- **Booking**: Mock booking (lưu vào database, không có booking thật)
- **Payment**: VNPay test mode

---

## ✅ Đã Hoàn Thành
1. ✅ `ui/home-page`
2. ✅ `ui/explore-page`
3. ✅ `ui/planning-page`
4. ✅ `ui/profile-page`

---

## 🔴 PHASE 1: Core UI Pages (Ưu tiên cao)

### 1. `ui/ai-chat-page` ⭐ **QUAN TRỌNG NHẤT**
- **Thời gian**: 5-7 ngày
- **Files**: `app/(tabs)/ai-chat.tsx`, `ai-chat.web.tsx`, `ai-chat.mobile.tsx`
- **Components**: chat-message, recommendation-card, quick-actions, conversation-list, quick-suggestions

### 2. `ui/item-details-page`
- **Thời gian**: 4-5 ngày
- **Files**: `app/item-details.tsx`
- **Components**: image-gallery, price-breakdown, reviews-section, amenities-list, booking-cta

### 3. `ui/payment-success-page`
- **Thời gian**: 2-3 ngày
- **Files**: `app/payment-success.tsx`
- **Components**: success-icon, booking-summary, navigation-actions

### 4. `ui/trip-details-page`
- **Thời gian**: 4-5 ngày
- **Files**: `app/trip/[id].tsx`
- **Components**: trip-header, day-timeline, activity-card, bookings-list, budget-breakdown

---

## 🟡 PHASE 2: Profile Sub-pages

### 5. `ui/my-trips-page`
- **Thời gian**: 3-4 ngày
- **Files**: `app/my-trips.tsx`
- **Components**: trip-card, filter-bar, sort-options, empty-state

### 6. `ui/my-bookings-page`
- **Thời gian**: 3-4 ngày
- **Files**: `app/my-bookings.tsx`
- **Components**: booking-card, filter-bar, booking-details-modal

### 7. `ui/favorites-page`
- **Thời gian**: 2-3 ngày
- **Files**: `app/favorites.tsx`
- **Components**: favorite-item-card, category-tabs

### 8. `ui/settings-page`
- **Thời gian**: 3-4 ngày
- **Files**: `app/settings.tsx`
- **Components**: profile-form, preferences-section, notifications-section, language-currency

---

## 🟢 PHASE 3: Supporting UI

### 9. `ui/itinerary-preview-modal`
- **Thời gian**: 3-4 ngày
- **Files**: `components/ai/itinerary-preview-modal.tsx`
- **Components**: itinerary-day-tab, itinerary-activity-item, itinerary-summary

### 10. `ui/payment-callback-page`
- **Thời gian**: 1-2 ngày
- **Files**: `app/payment-callback.tsx`

### 11. `ui/email-verification-page`
- **Thời gian**: 1-2 ngày
- **Files**: `app/(auth)/verify-email.tsx`

---

## 🚀 PHASE 4: Core Features (Sau khi UI xong)

### 1. `feat/ai-chat-backend`
- **Thời gian**: 7-10 ngày
- **Files**: `convex/ai.ts`, `services/aiService.ts`, `store/useAIChatStore.ts`
- **Dependencies**: `ui/ai-chat-page` đã merge

### 2. `feat/item-details-integration`
- **Thời gian**: 3-5 ngày
- **Files**: `convex/items.ts`, `services/apiService.ts`
- **Dependencies**: `ui/item-details-page` đã merge
- **APIs**: Amadeus (search), OpenWeatherMap (weather), Mock data

### 3. `feat/payment-integration`
- **Thời gian**: 5-7 ngày
- **Files**: `convex/payments.ts`, `services/paymentService.ts`, `convex/bookings.ts`
- **Dependencies**: `ui/payment-success-page`, `ui/payment-callback-page` đã merge
- **Booking**: Mock booking (lưu vào database)

### 4. `feat/trip-details-integration`
- **Thời gian**: 3-5 ngày
- **Files**: `convex/trips.ts`
- **Dependencies**: `ui/trip-details-page` đã merge

---

## 🟡 PHASE 5: Profile Features

### 5. `feat/my-trips-integration`
- **Thời gian**: 2-3 ngày
- **Dependencies**: `ui/my-trips-page` đã merge

### 6. `feat/my-bookings-integration`
- **Thời gian**: 3-4 ngày
- **Dependencies**: `ui/my-bookings-page` đã merge

### 7. `feat/favorites-integration`
- **Thời gian**: 2-3 ngày
- **Dependencies**: `ui/favorites-page` đã merge

### 8. `feat/settings-integration`
- **Thời gian**: 3-4 ngày
- **Dependencies**: `ui/settings-page` đã merge

---

## 📅 Timeline Tổng Quan

- **Phase 1**: 2-3 tuần (Core UI)
- **Phase 2**: 2 tuần (Profile UI)
- **Phase 3**: 1 tuần (Supporting UI)
- **Phase 4**: 3-4 tuần (Core Features)
- **Phase 5**: 2 tuần (Profile Features)

**Tổng**: 10-12 tuần

---

## 🎯 Bắt Đầu Ngay

**Branch đầu tiên**: `ui/ai-chat-page` ⭐

```bash
git checkout dev
git pull origin dev
git checkout -b ui/ai-chat-page
git push -u origin ui/ai-chat-page
```

