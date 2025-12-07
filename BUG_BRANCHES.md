# 🐛 Danh Sách Bug Branches Để Test

## 📋 Tổng Quan

Sau khi hoàn thành tất cả feature branches, cần test từng tính năng và fix các bugs phát hiện được. Mỗi bug branch sẽ tập trung vào một module/tính năng cụ thể.

---

## 🎯 Thứ Tự Test (Theo Dependencies)

```
1. Authentication & User Management (Foundation)
   ↓
2. Trip Management
   ↓
3. Booking & Payment
   ↓
4. Favorites & Settings
   ↓
5. AI Chat
   ↓
6. Item Details & Explore
```

---

## 🔐 1. `bug/auth-module`

**Mô tả**: Test và fix bugs trong Authentication & User Management module

**Files cần test**:
- `app/(auth)/login.tsx`
- `app/sso-callback.tsx`
- `app/(auth)/verify-email.tsx`
- `convex/users.ts`
- `store/useAuthStore.ts`
- `app/(tabs)/profile.tsx`

**Test Checklist**:
- [ ] Đăng ký tài khoản mới (email/password)
- [ ] Đăng ký với Google OAuth
- [ ] Đăng ký với Facebook OAuth
- [ ] Đăng nhập với email/password
- [ ] Đăng nhập với OAuth
- [ ] Đăng xuất
- [ ] Tự động tạo user trong Convex khi đăng nhập
- [ ] Cập nhật profile (tên, avatar)
- [ ] Cập nhật preferences (interests, budget, currency, language)
- [ ] Lưu và hiển thị search history
- [ ] Error handling (invalid credentials, network errors)
- [ ] Session management
- [ ] Redirect flows

**Bugs có thể gặp**:
- User không được tạo trong Convex sau khi đăng ký
- Preferences không được lưu
- Session không persist
- OAuth callback không hoạt động
- Error messages không hiển thị đúng

---

## 🗺️ 2. `bug/trip-management`

**Mô tả**: Test và fix bugs trong Trip Management module

**Files cần test**:
- `convex/trips.ts`
- `app/my-trips.tsx` (mobile & web)
- `app/trip/[id].tsx` (mobile & web)
- `app/(tabs)/planning.tsx` (mobile & web)
- `store/useTripStore.ts`

**Test Checklist**:
- [ ] Tạo trip mới
- [ ] Xem danh sách trips (my-trips)
- [ ] Xem chi tiết trip (trip/[id])
- [ ] Cập nhật itinerary
- [ ] Cập nhật trip status
- [ ] Xóa trip
- [ ] Share trip
- [ ] Filter trips (by status, destination)
- [ ] Sort trips
- [ ] Search trips
- [ ] Budget tracking
- [ ] Hiển thị bookings trong trip
- [ ] Error handling

**Bugs có thể gặp**:
- Trip không được tạo
- Itinerary không được cập nhật
- Filter/Sort không hoạt động
- Budget calculation sai
- Bookings không hiển thị trong trip
- Share link không hoạt động

---

## 📦 3. `bug/booking-payment`

**Mô tả**: Test và fix bugs trong Booking & Payment module

**Files cần test**:
- `convex/bookings.ts`
- `convex/payments.ts`
- `convex/paymentsActions.ts`
- `app/booking.tsx` (mobile & web)
- `app/payment-callback.tsx` (mobile & web)
- `app/payment-success.tsx`
- `app/my-bookings.tsx` (mobile & web)
- `services/paymentService.ts`

**Test Checklist**:
- [ ] Tạo booking từ item
- [ ] Xem danh sách bookings (my-bookings)
- [ ] Xem chi tiết booking
- [ ] Hủy booking
- [ ] Tạo payment
- [ ] VNPay payment flow (test mode)
- [ ] MoMo payment (mock)
- [ ] Bank transfer (mock)
- [ ] Payment callback handling
- [ ] Payment status updates
- [ ] Booking status updates sau payment
- [ ] Filter bookings (by status, type)
- [ ] Error handling

**Bugs có thể gặp**:
- Booking không được tạo
- Payment không được tạo
- VNPay URL không được generate đúng
- Payment callback không verify được hash
- Booking status không update sau payment
- Cancel booking không hoạt động
- Filter/Search không hoạt động

---

## ⭐ 4. `bug/favorites-settings`

**Mô tả**: Test và fix bugs trong Favorites & Settings module

**Files cần test**:
- `convex/favorites.ts`
- `app/favorites.tsx` (mobile & web)
- `app/settings.tsx` (mobile & web)
- `components/item/booking-cta.tsx`
- `components/settings/profile-form.tsx`

**Test Checklist**:
- [ ] Thêm item vào favorites (từ item-details)
- [ ] Xem danh sách favorites
- [ ] Xóa khỏi favorites
- [ ] Filter favorites (by type)
- [ ] Cập nhật profile (tên, avatar)
- [ ] Cập nhật preferences (interests, budget, currency, language)
- [ ] Logout
- [ ] Delete account (nếu có)
- [ ] Error handling

**Bugs có thể gặp**:
- Add to favorites không hoạt động
- Remove from favorites không hoạt động
- Favorites không hiển thị
- Preferences không được lưu
- Profile update không hoạt động
- Logout không clear state

---

## 🤖 5. `bug/ai-chat`

**Mô tả**: Test và fix bugs trong AI Chat module

**Files cần test**:
- `convex/ai.ts`
- `services/aiService.ts`
- `app/(tabs)/ai-chat.tsx` (mobile & web)
- `components/ai/chat-message.tsx`
- `components/ai/recommendation-card.tsx`

**Test Checklist**:
- [ ] Tạo conversation mới
- [ ] Gửi message đến AI
- [ ] Nhận response từ AI
- [ ] Hiển thị recommendations
- [ ] Chọn conversation cũ
- [ ] Xem danh sách conversations
- [ ] Generate itinerary từ conversation
- [ ] Quick actions (book, add to trip)
- [ ] Error handling (API errors, network errors)
- [ ] Loading states
- [ ] Real-time updates

**Bugs có thể gặp**:
- Message không được gửi
- AI response không được nhận
- Recommendations không hiển thị
- Conversation không được lưu
- Conversations list không load
- Itinerary generation không hoạt động
- Error handling không đúng

---

## 🔍 6. `bug/item-details-explore`

**Mô tả**: Test và fix bugs trong Item Details & Explore module

**Files cần test**:
- `convex/items.ts`
- `app/item-details.tsx` (mobile & web)
- `app/(tabs)/explore.tsx` (mobile & web)
- `components/item/image-gallery.tsx`
- `components/item/booking-cta.tsx`

**Test Checklist**:
- [ ] Tìm kiếm items (hotels, flights, attractions, restaurants, transport)
- [ ] Xem chi tiết item
- [ ] Hiển thị weather cho location
- [ ] Hiển thị reviews
- [ ] Add to favorites từ item-details
- [ ] Book từ item-details
- [ ] Filter items
- [ ] Sort items
- [ ] Error handling
- [ ] Loading states

**Bugs có thể gặp**:
- Search không trả về kết quả
- Item details không load
- Weather không hiển thị
- Reviews không load
- Add to favorites không hoạt động
- Book button không hoạt động
- Filter/Sort không hoạt động

---

## 📝 Cách Sử Dụng

### Bước 1: Tạo Bug Branch
```bash
git checkout dev
git pull origin dev
git checkout -b bug/auth-module
```

### Bước 2: Test Tính Năng
- Chạy app: `npm run dev`
- Test từng checklist item
- Ghi lại bugs phát hiện được

### Bước 3: Fix Bugs
- Fix từng bug một
- Commit với message: `fix(auth): [description]`
- Test lại sau khi fix

### Bước 4: Commit & Push
```bash
git add .
git commit -m "fix(auth): fix user creation and preferences update"
git push origin bug/auth-module
```

### Bước 5: Tạo Pull Request
- Base: `dev`
- Compare: `bug/auth-module`
- Title: `fix(auth): Fix authentication and user management bugs`
- Description: List các bugs đã fix

---

## 🎯 Ưu Tiên Test

1. **Cao nhất**: `bug/auth-module` - Foundation, tất cả modules khác phụ thuộc
2. **Cao**: `bug/trip-management` - Core feature
3. **Cao**: `bug/booking-payment` - Critical flow
4. **Trung bình**: `bug/favorites-settings` - User preferences
5. **Trung bình**: `bug/ai-chat` - Feature chính
6. **Thấp**: `bug/item-details-explore` - Supporting features

---

## 📊 Tracking Progress

Tạo file `BUG_TRACKING.md` để track:
- Bugs đã phát hiện
- Bugs đã fix
- Bugs còn lại
- Test results

---

*Danh sách này sẽ được cập nhật khi phát hiện thêm bugs trong quá trình test.*


