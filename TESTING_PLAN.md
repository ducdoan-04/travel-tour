# 🧪 Kế Hoạch Testing & Review Modules

## 🎯 MỤC TIÊU
Review và test từng module một cách có hệ thống, đảm bảo chất lượng code trước khi merge vào develop/main.

---

## 📋 THỨ TỰ TEST CÁC MODULES

### ⚠️ QUAN TRỌNG: Test theo thứ tự này vì có dependencies

```
1. Authentication & User Management (Foundation)
   ↓
2. Trip Management (Core - phụ thuộc Auth)
   ↓
3. Planning Module (phụ thuộc Trip)
   ↓
4. Booking Module (phụ thuộc Trip)
   ↓
5. Payment Module (phụ thuộc Booking)
   ↓
6. Explore & Search (Independent)
   ↓
7. Home Dashboard (phụ thuộc nhiều modules)
```

---

## 🔐 MODULE 1: Authentication & User Management
**Priority**: ⭐⭐⭐⭐⭐ (CAO NHẤT - Test đầu tiên)
**Branch**: `test/auth-module` hoặc `bugfix/auth-issues`
**Reason**: Tất cả modules khác phụ thuộc vào authentication

### Files cần test:
- `app/(auth)/login.tsx`
- `store/useAuthStore.ts`
- `convex/users.ts`
- `app/(tabs)/profile.tsx`

### Test Checklist:

#### 1.1 Authentication Flow
- [ ] **Đăng ký tài khoản mới**
  - [ ] Tạo tài khoản với Clerk
  - [ ] User được tạo trong Convex database
  - [ ] Profile được khởi tạo với default values
  - [ ] Redirect đến home sau khi đăng ký thành công
  
- [ ] **Đăng nhập**
  - [ ] Đăng nhập với email/password
  - [ ] Đăng nhập với Google OAuth
  - [ ] Đăng nhập với Facebook OAuth
  - [ ] Session được lưu đúng cách
  - [ ] Redirect đến home sau khi đăng nhập
  
- [ ] **Đăng xuất**
  - [ ] Logout xóa session
  - [ ] Redirect đến login screen
  - [ ] State được clear đúng cách

#### 1.2 User Profile Management
- [ ] **Xem profile**
  - [ ] Hiển thị thông tin user đúng
  - [ ] Avatar hiển thị (nếu có)
  - [ ] Email, name hiển thị đúng
  
- [ ] **Cập nhật profile**
  - [ ] Cập nhật tên
  - [ ] Cập nhật avatar
  - [ ] Changes được lưu vào database
  - [ ] UI update real-time

#### 1.3 User Preferences
- [ ] **Cập nhật preferences**
  - [ ] Cập nhật sở thích (interests)
  - [ ] Cập nhật ngân sách (budget)
  - [ ] Cập nhật tiền tệ (currency)
  - [ ] Cập nhật ngôn ngữ (language)
  - [ ] Changes được lưu vào database
  - [ ] Preferences được áp dụng trong app

#### 1.4 Search History
- [ ] **Lưu search history**
  - [ ] Mỗi search được lưu vào history
  - [ ] Chỉ lưu 10 searches gần nhất
  - [ ] History được hiển thị đúng
  
- [ ] **Xóa search history**
  - [ ] Có thể xóa từng item
  - [ ] Có thể xóa tất cả

#### 1.5 Error Handling
- [ ] **Invalid credentials**
  - [ ] Hiển thị error message rõ ràng
  - [ ] Không crash app
  
- [ ] **Network errors**
  - [ ] Handle offline state
  - [ ] Retry mechanism
  - [ ] User-friendly error messages

#### 1.6 Security
- [ ] **Token management**
  - [ ] Tokens được lưu an toàn (Secure Store)
  - [ ] Tokens expire đúng cách
  - [ ] Refresh token hoạt động
  
- [ ] **Data validation**
  - [ ] Input validation
  - [ ] SQL injection prevention (nếu có)
  - [ ] XSS prevention

### Test Cases cần chạy:

```typescript
// Test 1: Đăng ký user mới
describe('User Registration', () => {
  it('should create new user in Convex when registering with Clerk', async () => {
    // Test implementation
  });
  
  it('should initialize user with default preferences', async () => {
    // Test implementation
  });
});

// Test 2: Đăng nhập
describe('User Login', () => {
  it('should authenticate user with Clerk', async () => {
    // Test implementation
  });
  
  it('should sync user data from Convex', async () => {
    // Test implementation
  });
});

// Test 3: Preferences
describe('User Preferences', () => {
  it('should update preferences and save to database', async () => {
    // Test implementation
  });
});
```

### Manual Testing Steps:

1. **Setup test environment**
   ```bash
   # Tạo branch test
   git checkout develop
   git pull origin develop
   git checkout -b test/auth-module
   ```

2. **Test đăng ký**
   - Mở app
   - Click "Đăng ký"
   - Điền thông tin hoặc dùng OAuth
   - Verify user được tạo trong Convex dashboard
   - Verify profile screen hiển thị đúng

3. **Test đăng nhập**
   - Logout
   - Login lại
   - Verify session được giữ
   - Verify data được load đúng

4. **Test profile updates**
   - Vào Profile tab
   - Edit name, preferences
   - Verify changes được lưu
   - Reload app, verify data vẫn còn

### Issues cần check:
- [ ] Console errors
- [ ] TypeScript errors
- [ ] Performance issues
- [ ] UI/UX issues
- [ ] Accessibility issues

### Khi nào merge:
- ✅ Tất cả test cases pass
- ✅ Không có console errors
- ✅ Code review approved
- ✅ Manual testing completed

---

## ✈️ MODULE 2: Trip Management
**Priority**: ⭐⭐⭐⭐⭐ (CAO - Test thứ 2)
**Branch**: `test/trip-management`
**Reason**: Core business logic, nhiều modules phụ thuộc

### Files cần test:
- `convex/trips.ts`
- `store/useTripStore.ts`

### Test Checklist:

#### 2.1 Create Trip
- [ ] **Tạo trip mới**
  - [ ] Tạo trip với đầy đủ thông tin
  - [ ] Trip được lưu vào database
  - [ ] Status mặc định là "planning"
  - [ ] Itinerary được khởi tạo rỗng
  - [ ] Participants array rỗng
  - [ ] isShared = false

#### 2.2 Get Trips
- [ ] **Lấy trips của user**
  - [ ] Query trả về đúng trips của user
  - [ ] Sắp xếp theo thời gian (mới nhất trước)
  - [ ] Không trả về trips của user khác
  
- [ ] **Lấy trip theo ID**
  - [ ] Trả về đúng trip
  - [ ] Handle case trip không tồn tại
  - [ ] Handle case user không có quyền

#### 2.3 Update Itinerary
- [ ] **Thêm activities**
  - [ ] Thêm activity vào ngày cụ thể
  - [ ] Activity có đầy đủ thông tin
  - [ ] Itinerary được update đúng
  - [ ] updatedAt được cập nhật
  
- [ ] **Sửa activities**
  - [ ] Update activity info
  - [ ] Changes được lưu
  
- [ ] **Xóa activities**
  - [ ] Xóa activity
  - [ ] Itinerary được update

#### 2.4 Update Trip Status
- [ ] **Chuyển status**
  - [ ] planning → confirmed
  - [ ] confirmed → ongoing
  - [ ] ongoing → completed
  - [ ] Bất kỳ → cancelled
  - [ ] Invalid transitions được reject

#### 2.5 Share Trip
- [ ] **Chia sẻ trip**
  - [ ] Tạo share link
  - [ ] isShared = true
  - [ ] shareLink được lưu
  - [ ] Link có thể access (nếu implement)

#### 2.6 Participants
- [ ] **Thêm participants**
  - [ ] Thêm email vào participants array
  - [ ] Validate email format
  - [ ] Không duplicate

#### 2.7 Real-time Updates
- [ ] **Convex real-time**
  - [ ] Changes sync real-time
  - [ ] Multiple users xem cùng trip
  - [ ] Conflicts được handle

### Test Cases:

```typescript
describe('Trip Management', () => {
  it('should create trip with correct default values', async () => {
    // Test
  });
  
  it('should update itinerary correctly', async () => {
    // Test
  });
  
  it('should validate status transitions', async () => {
    // Test
  });
});
```

### Manual Testing:
1. Tạo trip mới
2. Thêm activities vào itinerary
3. Update trip status
4. Test share functionality
5. Verify real-time sync

---

## 📅 MODULE 3: Planning Module
**Priority**: ⭐⭐⭐⭐ (CAO)
**Branch**: `test/planning-module`
**Dependencies**: Trip Management

### Files cần test:
- `app/(tabs)/planning.tsx`

### Test Checklist:

#### 3.1 UI Components
- [ ] **Empty state**
  - [ ] Hiển thị khi chưa có trip
  - [ ] Button "Tạo chuyến đi" hoạt động
  
- [ ] **Trip info display**
  - [ ] Hiển thị title, destination, dates
  - [ ] Hiển thị budget
  - [ ] Format đúng

#### 3.2 Day Tabs
- [ ] **Tab navigation**
  - [ ] Switch giữa các ngày
  - [ ] Active tab highlight đúng
  - [ ] Date hiển thị đúng format

#### 3.3 Activities
- [ ] **Hiển thị activities**
  - [ ] Activities hiển thị đúng ngày
  - [ ] Sắp xếp theo thời gian
  - [ ] Icon theo type đúng
  
- [ ] **Thêm activity**
  - [ ] Modal mở đúng
  - [ ] Form validation
  - [ ] Save activity thành công
  - [ ] Activity xuất hiện trong list
  
- [ ] **Sửa activity**
  - [ ] Edit modal mở với data đúng
  - [ ] Update thành công
  
- [ ] **Xóa activity**
  - [ ] Confirm dialog
  - [ ] Xóa thành công

#### 3.4 Create Trip Modal
- [ ] **Form validation**
  - [ ] Required fields
  - [ ] Date validation
  - [ ] Budget validation (số dương)
  
- [ ] **Submit**
  - [ ] Tạo trip thành công
  - [ ] Modal đóng
  - [ ] Trip hiển thị trong planning

### Manual Testing:
1. Tạo trip mới từ planning screen
2. Thêm activities cho các ngày
3. Test edit/delete activities
4. Verify data sync với backend

---

## 📋 MODULE 4: Booking Module
**Priority**: ⭐⭐⭐⭐ (CAO)
**Branch**: `test/booking-module`
**Dependencies**: Trip Management

### Files cần test:
- `convex/bookings.ts`
- `app/booking.tsx`

### Test Checklist:

#### 4.1 Create Booking
- [ ] **Tạo booking**
  - [ ] Tạo booking với đầy đủ thông tin
  - [ ] Link với trip đúng
  - [ ] Status mặc định "pending"
  - [ ] Booking được lưu vào database

#### 4.2 Get Bookings
- [ ] **Lấy bookings của trip**
  - [ ] Query trả về đúng bookings
  - [ ] Filter theo type
  - [ ] Sắp xếp đúng

#### 4.3 Update Booking Status
- [ ] **Status transitions**
  - [ ] pending → confirmed
  - [ ] confirmed → completed
  - [ ] Bất kỳ → cancelled
  - [ ] Payment ID được link đúng

#### 4.4 Booking Types
- [ ] **Hotel booking**
  - [ ] Check-in/check-out dates
  - [ ] Guests count
  
- [ ] **Flight booking**
  - [ ] Departure/arrival info
  
- [ ] **Attraction booking**
  - [ ] Date/time
  - [ ] Number of tickets
  
- [ ] **Restaurant booking**
  - [ ] Reservation time
  - [ ] Number of guests

---

## 💳 MODULE 5: Payment Module
**Priority**: ⭐⭐⭐⭐ (CAO)
**Branch**: `test/payment-module`
**Dependencies**: Booking Module

### Files cần test:
- `convex/payments.ts`
- `services/paymentService.ts`

### Test Checklist:

#### 5.1 Create Payment
- [ ] **Tạo payment record**
  - [ ] Link với booking đúng
  - [ ] Amount, currency đúng
  - [ ] Status mặc định "pending"
  - [ ] Payment được lưu

#### 5.2 VNPay Integration
- [ ] **Generate payment URL**
  - [ ] URL được tạo đúng format
  - [ ] Hash signature đúng
  - [ ] Parameters đầy đủ
  
- [ ] **Verify response**
  - [ ] Verify hash signature
  - [ ] Handle success response
  - [ ] Handle failed response
  - [ ] Update payment status

#### 5.3 Webhook Handling
- [ ] **Process webhook**
  - [ ] Verify webhook signature
  - [ ] Update payment status
  - [ ] Update booking status khi payment completed
  - [ ] Handle duplicate webhooks

#### 5.4 Payment Methods
- [ ] **VNPay**
  - [ ] Full flow test (sandbox)
  
- [ ] **MoMo** (nếu implement)
  - [ ] Mock flow test
  
- [ ] **Bank Transfer**
  - [ ] Mock flow test

---

## 🗺️ MODULE 6: Explore & Search
**Priority**: ⭐⭐⭐ (TRUNG BÌNH)
**Branch**: `test/explore-search`
**Dependencies**: None (Independent)

### Files cần test:
- `app/(tabs)/explore.tsx`
- `services/apiService.ts`
- `convex/api.ts`

### Test Checklist:

#### 6.1 Search Functionality
- [ ] **Basic search**
  - [ ] Search by destination
  - [ ] Search by hotel name
  - [ ] Search by attraction
  - [ ] Results hiển thị đúng
  
- [ ] **Filters**
  - [ ] Filter by interests
  - [ ] Filter by budget
  - [ ] Filter by duration
  - [ ] Multiple filters combine đúng

#### 6.2 API Integration
- [ ] **Amadeus API** (nếu tích hợp thật)
  - [ ] Search hotels
  - [ ] Search flights
  - [ ] Error handling
  
- [ ] **TripAdvisor API** (nếu tích hợp thật)
  - [ ] Search attractions
  - [ ] Error handling
  
- [ ] **OpenWeather API**
  - [ ] Get weather data
  - [ ] Error handling

#### 6.3 Search Cache
- [ ] **Cache mechanism**
  - [ ] Results được cache
  - [ ] Cache expires đúng
  - [ ] Cache được sử dụng khi query giống

#### 6.4 UI/UX
- [ ] **Search bar**
  - [ ] Input hoạt động
  - [ ] Placeholder text
  - [ ] Clear button
  
- [ ] **Results display**
  - [ ] Cards hiển thị đúng
  - [ ] Images load
  - [ ] Ratings hiển thị
  - [ ] Prices format đúng

---

## 🏠 MODULE 7: Home Dashboard
**Priority**: ⭐⭐⭐ (TRUNG BÌNH)
**Branch**: `test/home-dashboard`
**Dependencies**: Multiple modules

### Files cần test:
- `app/(tabs)/index.tsx`

### Test Checklist:

#### 7.1 Display Data
- [ ] **User greeting**
  - [ ] Hiển thị tên user đúng
  - [ ] Personalization
  
- [ ] **Upcoming trips**
  - [ ] Hiển thị trips sắp tới
  - [ ] Filter đúng (confirmed, planning)
  - [ ] Limit 2 trips
  - [ ] Empty state khi không có
  
- [ ] **Quick suggestions**
  - [ ] Hiển thị suggestions
  - [ ] Click navigate đúng

#### 7.2 Quick Actions
- [ ] **Tạo chuyến đi**
  - [ ] Navigate đến planning
  
- [ ] **Tìm kiếm**
  - [ ] Navigate đến explore
  
- [ ] **Bản đồ**
  - [ ] Navigate đến map (nếu có)

#### 7.3 Search Bar
- [ ] **Quick search**
  - [ ] Input hoạt động
  - [ ] Navigate đến explore với query

---

## 📝 QUY TRÌNH TEST & MERGE

### Bước 1: Tạo Test Branch
```bash
git checkout develop
git pull origin develop
git checkout -b test/[module-name]
```

### Bước 2: Review Code
- [ ] Đọc code và hiểu logic
- [ ] Check TypeScript types
- [ ] Check error handling
- [ ] Check performance

### Bước 3: Run Tests
```bash
# Type check
npm run type-check

# Lint
npm run lint

# Manual testing
npm run dev
```

### Bước 4: Document Issues
- Tạo file `TEST_RESULTS_[MODULE].md` với:
  - Test results
  - Issues found
  - Screenshots (nếu có)
  - Recommendations

### Bước 5: Fix Issues
- Fix bugs trên test branch
- Commit với message: `fix([module]): [description]`

### Bước 6: Create Pull Request
- Base: `develop`
- Compare: `test/[module-name]`
- Title: `test([module]): Review and test [module name]`
- Description: Include test results

### Bước 7: Code Review & Merge
- Review code
- Approve PR
- Merge vào develop
- Delete test branch

---

## 🎯 MODULE CẦN TEST ĐẦU TIÊN

### ⭐ **MODULE 1: Authentication & User Management**

**Lý do**:
1. **Foundation**: Tất cả modules khác phụ thuộc vào authentication
2. **Security**: Critical cho bảo mật app
3. **User Experience**: Ảnh hưởng trực tiếp đến UX
4. **Data Integrity**: Đảm bảo user data được lưu đúng

**Thời gian ước tính**: 2-3 ngày

**Sau khi test xong Module 1**, tiếp tục với:
- Module 2: Trip Management
- Module 3: Planning
- Module 4: Booking
- Module 5: Payment
- Module 6: Explore & Search
- Module 7: Home Dashboard

---

## 📊 TEST TRACKING

Tạo file `TEST_PROGRESS.md` để track:

```markdown
## Test Progress

### ✅ Completed
- [x] Module 1: Authentication (Date: YYYY-MM-DD)

### 🔄 In Progress
- [ ] Module 2: Trip Management

### ⏳ Pending
- [ ] Module 3: Planning
- [ ] Module 4: Booking
- [ ] Module 5: Payment
- [ ] Module 6: Explore & Search
- [ ] Module 7: Home Dashboard
```

---

*Bắt đầu test với Module 1: Authentication & User Management ngay bây giờ!*

