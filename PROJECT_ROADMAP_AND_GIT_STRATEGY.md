# 📋 Tổng Quan Dự Án & Chiến Lược Git

## 🎯 TỔNG QUAN DỰ ÁN TRAVEL TOUR APP

### Mô Tả Dự Án
Ứng dụng du lịch thông minh với AI, được xây dựng bằng React Native (Expo) + Convex backend, tích hợp nhiều API bên ngoài và hệ thống thanh toán.

---

## 📦 CÁC MODULE CHÍNH VÀ CHỨC NĂNG

### 1. 🔐 Module Authentication & User Management
**Trạng thái**: ✅ Hoàn thành
**Files**: 
- `app/(auth)/login.tsx`
- `store/useAuthStore.ts`
- `convex/users.ts`
- `app/(tabs)/profile.tsx`

**Chức năng**:
- ✅ Đăng nhập/Đăng ký qua Clerk
- ✅ Quản lý session người dùng
- ✅ Quản lý profile (tên, email, avatar)
- ✅ Quản lý preferences (sở thích, ngân sách, tiền tệ, ngôn ngữ)
- ✅ Lịch sử tìm kiếm
- ✅ Thống kê cá nhân

**Database Tables**:
- `users`: Thông tin user, preferences, search history

---

### 2. 🗺️ Module Explore & Search
**Trạng thái**: ✅ Hoàn thành (cơ bản)
**Files**:
- `app/(tabs)/explore.tsx`
- `services/apiService.ts`
- `convex/api.ts`

**Chức năng**:
- ✅ Tìm kiếm điểm đến, khách sạn, nhà hàng, điểm tham quan
- ✅ Lọc theo sở thích, ngân sách, thời lượng
- ✅ Hiển thị điểm đến phổ biến
- ✅ Tích hợp Amadeus API (hotels, flights)
- ✅ Tích hợp TripAdvisor API (attractions)
- ✅ Tích hợp OpenWeather API (weather)
- ⚠️ Đang dùng mock data (cần tích hợp thật)

**Database Tables**:
- `searchCache`: Cache kết quả tìm kiếm

**Cần cải thiện**:
- Tích hợp thật với APIs thay vì mock
- Cải thiện search algorithm
- Thêm filters nâng cao

---

### 3. ✈️ Module Trip Management
**Trạng thái**: ✅ Hoàn thành
**Files**:
- `convex/trips.ts`
- `store/useTripStore.ts`

**Chức năng**:
- ✅ Tạo chuyến đi mới
- ✅ Quản lý lịch trình (itinerary) theo ngày
- ✅ Quản lý trạng thái (planning, confirmed, ongoing, completed, cancelled)
- ✅ Chia sẻ chuyến đi
- ✅ Thêm người tham gia

**Database Tables**:
- `trips`: Chuyến đi, itinerary, participants, status

---

### 4. 📅 Module Planning
**Trạng thái**: ✅ Hoàn thành
**Files**:
- `app/(tabs)/planning.tsx`

**Chức năng**:
- ✅ Giao diện lập kế hoạch chi tiết theo ngày
- ✅ Tab chuyển đổi giữa các ngày
- ✅ Thêm/sửa/xóa hoạt động
- ✅ Quản lý thời gian và chi phí
- ✅ Modal tạo chuyến đi
- ✅ Modal thêm hoạt động

**Cần cải thiện**:
- Drag & drop để sắp xếp activities
- Auto-suggest activities dựa trên location
- Tích hợp với map để xem route

---

### 5. 🏠 Module Home Dashboard
**Trạng thái**: ✅ Hoàn thành
**Files**:
- `app/(tabs)/index.tsx`

**Chức năng**:
- ✅ Hiển thị lời chào cá nhân hóa
- ✅ Thanh tìm kiếm nhanh
- ✅ Hiển thị chuyến đi sắp tới
- ✅ Gợi ý điểm đến nhanh
- ✅ Quick actions

**Cần cải thiện**:
- Widgets có thể tùy chỉnh
- Thông báo thời tiết
- Lịch sự kiện

---

### 6. 📋 Module Booking
**Trạng thái**: ✅ Hoàn thành (cơ bản)
**Files**:
- `convex/bookings.ts`
- `app/booking.tsx`

**Chức năng**:
- ✅ Tạo booking cho hotel, flight, attraction, restaurant, transport
- ✅ Quản lý trạng thái booking
- ✅ Liên kết với trip
- ✅ Lưu thông tin provider

**Database Tables**:
- `bookings`: Booking info, status, payment info

**Cần cải thiện**:
- Tích hợp thật với booking providers
- Email confirmations
- Booking management UI tốt hơn

---

### 7. 💳 Module Payment
**Trạng thái**: ✅ Hoàn thành
**Files**:
- `convex/payments.ts`
- `services/paymentService.ts`

**Chức năng**:
- ✅ Tích hợp VNPay
- ✅ Tích hợp MoMo (mock)
- ✅ Chuyển khoản ngân hàng (mock)
- ✅ Xử lý webhook
- ✅ Quản lý trạng thái thanh toán
- ✅ Thống kê thanh toán

**Database Tables**:
- `payments`: Payment info, transaction ID, status

**Cần cải thiện**:
- Tích hợp thật MoMo
- Tích hợp thêm payment methods
- Refund handling

---

### 8. 🤖 Module AI Chat & Recommendation ⭐ MỚI
**Trạng thái**: 📝 Đang thiết kế - CHƯA IMPLEMENT
**Files**: (Chưa có, cần tạo)
- `app/(tabs)/ai-chat.tsx` (mới)
- `components/ai/` (mới)
- `convex/ai.ts` (mới)
- `services/aiService.ts` (mới)
- `store/useAIChatStore.ts` (mới)

**Chức năng** (Cần implement):
- ❌ Chat interface với AI
- ❌ AI tư vấn điểm đến dựa trên prompt
- ❌ Hiển thị recommendations dưới dạng cards
- ❌ Quick actions sau mỗi AI response
- ❌ Tạo lịch trình tự động từ AI
- ❌ Context-aware conversation
- ❌ Voice input (tùy chọn)

**Database Tables** (Cần thêm):
- `aiConversations`: Chat history, messages, recommendations
- `aiRecommendations`: Cache recommendations

**Dependencies cần thêm**:
- OpenAI SDK hoặc Anthropic SDK
- Voice recognition (optional)

---

### 9. 📊 Module Analytics
**Trạng thái**: ✅ Schema có sẵn, chưa implement UI
**Files**:
- `convex/schema.ts` (analytics table)

**Chức năng**:
- ✅ Schema sẵn sàng
- ❌ UI để xem analytics
- ❌ Dashboard cho admin
- ❌ Event tracking implementation

**Database Tables**:
- `analytics`: Events, user tracking

---

### 10. 🎨 Module UI Components
**Trạng thái**: ✅ Hoàn thành (cơ bản)
**Files**:
- `components/`

**Chức năng**:
- ✅ Themed components
- ✅ Reusable UI components
- ✅ Icons và animations

**Cần cải thiện**:
- Thêm animations
- Loading states tốt hơn
- Error boundaries

---

## 🎯 PHÂN CHIA NHIỆM VỤ (TASK BREAKDOWN)

### Phase 1: Foundation & Core Features ✅
**Status**: Hoàn thành
- [x] Setup project (Expo, Convex, Clerk)
- [x] Authentication module
- [x] User management
- [x] Basic trip management
- [x] Planning interface
- [x] Booking system
- [x] Payment integration (VNPay)

---

### Phase 2: AI Chat Module ⭐ PRIORITY
**Status**: Cần implement
**Estimated Time**: 3-4 tuần

#### Task 2.1: Setup AI Infrastructure
**Time**: 3-4 ngày
- [ ] Tạo schema cho `aiConversations` và `aiRecommendations`
- [ ] Setup AI service (OpenAI/Claude integration)
- [ ] Tạo environment variables cho AI API keys
- [ ] Setup error handling và rate limiting

#### Task 2.2: AI Chat UI Components
**Time**: 5-6 ngày
- [ ] Tạo `app/(tabs)/ai-chat.tsx` screen
- [ ] Tạo `components/ai/chat-message.tsx`
- [ ] Tạo `components/ai/recommendation-card.tsx`
- [ ] Tạo `components/ai/quick-actions.tsx`
- [ ] Tạo `components/ai/quick-suggestions.tsx`
- [ ] Style và animations

#### Task 2.3: AI Backend Logic
**Time**: 5-6 ngày
- [ ] Implement `convex/ai.ts` với các functions:
  - `sendMessage` action
  - `generateItinerary` action
  - `getConversation` query
  - `getUserConversations` query
- [ ] Implement `services/aiService.ts`:
  - AI API integration
  - Prompt building
  - Response parsing
  - Recommendation enrichment

#### Task 2.4: State Management & Integration
**Time**: 3-4 ngày
- [ ] Tạo `store/useAIChatStore.ts`
- [ ] Integrate với existing trip store
- [ ] Real-time updates với Convex
- [ ] Connect recommendations với booking flow

#### Task 2.5: Testing & Polish
**Time**: 3-4 ngày
- [ ] Unit tests cho AI service
- [ ] Integration tests
- [ ] UI/UX improvements
- [ ] Performance optimization
- [ ] Error handling improvements

---

### Phase 3: Enhance Existing Features
**Status**: Cải thiện
**Estimated Time**: 2-3 tuần

#### Task 3.1: Improve Search & Explore
**Time**: 4-5 ngày
- [ ] Tích hợp thật với Amadeus API (thay mock)
- [ ] Tích hợp thật với TripAdvisor API
- [ ] Cải thiện search algorithm
- [ ] Thêm advanced filters
- [ ] Map integration

#### Task 3.2: Enhance Planning Module
**Time**: 3-4 ngày
- [ ] Drag & drop để sắp xếp activities
- [ ] Auto-suggest activities
- [ ] Map view cho itinerary
- [ ] Route optimization
- [ ] Budget tracking improvements

#### Task 3.3: Improve Booking Flow
**Time**: 3-4 ngày
- [ ] Tích hợp thật với booking providers
- [ ] Email confirmations
- [ ] Booking management UI
- [ ] Cancellation flow
- [ ] Refund handling

---

### Phase 4: Additional Features
**Status**: Nice to have
**Estimated Time**: 2-3 tuần

#### Task 4.1: Analytics Dashboard
**Time**: 4-5 ngày
- [ ] Analytics UI
- [ ] Event tracking implementation
- [ ] Admin dashboard
- [ ] Reports generation

#### Task 4.2: Notifications
**Time**: 3-4 ngày
- [ ] Push notifications setup
- [ ] Trip reminders
- [ ] Weather alerts
- [ ] Booking confirmations

#### Task 4.3: Offline Mode
**Time**: 4-5 ngày
- [ ] Offline data storage
- [ ] Sync when online
- [ ] Offline itinerary view

#### Task 4.4: Social Features
**Time**: 3-4 ngày
- [ ] Share trips
- [ ] Reviews và ratings
- [ ] Follow other travelers
- [ ] Trip recommendations from friends

---

## 🌳 CHIẾN LƯỢC GIT BRANCHING

### Branch Structure

```
main (production)
  │
  ├── develop (development - tích hợp tất cả features)
  │   │
  │   ├── feature/ai-chat-module (AI Chat feature)
  │   │   ├── feature/ai-chat-setup
  │   │   ├── feature/ai-chat-ui
  │   │   ├── feature/ai-chat-backend
  │   │   └── feature/ai-chat-integration
  │   │
  │   ├── feature/enhance-search (Cải thiện search)
  │   ├── feature/enhance-planning (Cải thiện planning)
  │   ├── feature/enhance-booking (Cải thiện booking)
  │   │
  │   ├── bugfix/xxx (Bug fixes)
  │   └── hotfix/xxx (Hot fixes cho production)
```

---

## 📝 QUY TRÌNH GIT WORKFLOW

### 1. Branch Naming Convention

#### Feature Branches
```
feature/ai-chat-module
feature/ai-chat-ui
feature/ai-chat-backend
feature/enhance-search
feature/enhance-planning
```

#### Bugfix Branches
```
bugfix/search-filter-error
bugfix/payment-webhook-issue
```

#### Hotfix Branches
```
hotfix/critical-payment-bug
hotfix/security-patch
```

---

### 2. Workflow Chi Tiết

#### A. Tạo Feature Branch

```bash
# 1. Đảm bảo develop đã update
git checkout develop
git pull origin develop

# 2. Tạo feature branch từ develop
git checkout -b feature/ai-chat-module

# 3. Push branch lên remote
git push -u origin feature/ai-chat-module
```

#### B. Làm Việc Trên Feature Branch

```bash
# 1. Commit thường xuyên với message rõ ràng
git add .
git commit -m "feat(ai-chat): add chat message component"

# 2. Push thường xuyên
git push origin feature/ai-chat-module

# 3. Nếu có conflict với develop, rebase
git checkout develop
git pull origin develop
git checkout feature/ai-chat-module
git rebase develop
```

#### C. Commit Message Convention

Sử dụng **Conventional Commits**:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code refactoring
- `test`: Tests
- `chore`: Maintenance

**Examples**:
```
feat(ai-chat): add recommendation card component
fix(payment): handle VNPay webhook timeout
docs(readme): update installation instructions
refactor(trips): optimize itinerary update logic
```

---

### 3. Merge Process

#### A. Merge Feature Branch vào Develop

**Khi feature hoàn thành**:

```bash
# 1. Đảm bảo code đã test và review
# 2. Update develop
git checkout develop
git pull origin develop

# 3. Merge feature branch
git merge feature/ai-chat-module --no-ff

# 4. Resolve conflicts nếu có
# 5. Test lại
# 6. Push develop
git push origin develop

# 7. Xóa feature branch (local và remote)
git branch -d feature/ai-chat-module
git push origin --delete feature/ai-chat-module
```

**Hoặc sử dụng Pull Request (Recommended)**:

1. Tạo Pull Request trên GitHub/GitLab:
   - Base: `develop`
   - Compare: `feature/ai-chat-module`
   - Title: `feat(ai-chat): Add AI Chat module`
   - Description: Mô tả chi tiết changes

2. Review process:
   - Code review
   - CI/CD checks
   - Manual testing

3. Sau khi approve:
   - Merge PR (squash hoặc merge commit)
   - Xóa branch tự động

---

#### B. Merge Develop vào Main (Release)

**Khi release version mới**:

```bash
# 1. Tạo release branch từ develop
git checkout develop
git pull origin develop
git checkout -b release/v1.1.0

# 2. Update version numbers, changelog
# 3. Test kỹ
# 4. Merge vào main
git checkout main
git pull origin main
git merge release/v1.1.0 --no-ff

# 5. Tag version
git tag -a v1.1.0 -m "Release version 1.1.0"
git push origin main
git push origin --tags

# 6. Merge lại vào develop (nếu có hotfix)
git checkout develop
git merge main
git push origin develop

# 7. Xóa release branch
git branch -d release/v1.1.0
```

---

#### C. Hotfix Process

**Khi có bug critical trên production**:

```bash
# 1. Tạo hotfix branch từ main
git checkout main
git pull origin main
git checkout -b hotfix/critical-payment-bug

# 2. Fix bug
# 3. Test
# 4. Merge vào main
git checkout main
git merge hotfix/critical-payment-bug --no-ff
git tag -a v1.0.1 -m "Hotfix: Critical payment bug"
git push origin main
git push origin --tags

# 5. Merge vào develop
git checkout develop
git merge main
git push origin develop

# 6. Xóa hotfix branch
git branch -d hotfix/critical-payment-bug
```

---

### 4. Branch Protection Rules

**Setup trên GitHub/GitLab**:

#### Main Branch:
- ✅ Require pull request reviews
- ✅ Require status checks to pass
- ✅ Require branches to be up to date
- ✅ Do not allow force pushes
- ✅ Do not allow deletions

#### Develop Branch:
- ✅ Require pull request reviews (1 reviewer)
- ✅ Require status checks to pass
- ⚠️ Allow force pushes (chỉ cho maintainers)

---

## 🔄 QUY TRÌNH LÀM VIỆC CHO AI CHAT MODULE

### Step-by-Step Workflow

#### Week 1: Setup & Infrastructure

**Day 1-2: Setup**
```bash
# Branch: feature/ai-chat-setup
git checkout develop
git pull origin develop
git checkout -b feature/ai-chat-setup

# Tasks:
# - Add AI schema to convex/schema.ts
# - Setup AI service structure
# - Add environment variables

git add .
git commit -m "feat(ai-chat): setup AI infrastructure and schema"
git push origin feature/ai-chat-setup
```

**Day 3-4: AI Service**
```bash
# Continue trên feature/ai-chat-setup
# Tasks:
# - Implement services/aiService.ts
# - Setup OpenAI/Claude integration
# - Add error handling

git add .
git commit -m "feat(ai-chat): implement AI service with OpenAI integration"
git push origin feature/ai-chat-setup
```

**End of Week 1: Merge setup**
```bash
# Create PR: feature/ai-chat-setup → develop
# After review and approval, merge
```

---

#### Week 2: UI Components

**Day 1-2: Chat Screen**
```bash
# Branch: feature/ai-chat-ui
git checkout develop
git pull origin develop
git checkout -b feature/ai-chat-ui

# Tasks:
# - Create app/(tabs)/ai-chat.tsx
# - Basic chat interface
# - Message bubbles

git add .
git commit -m "feat(ai-chat): add chat screen with message bubbles"
git push origin feature/ai-chat-ui
```

**Day 3-4: Recommendation Cards**
```bash
# Continue trên feature/ai-chat-ui
# Tasks:
# - Create components/ai/recommendation-card.tsx
# - Create components/ai/quick-actions.tsx
# - Style và animations

git add .
git commit -m "feat(ai-chat): add recommendation cards and quick actions"
git push origin feature/ai-chat-ui
```

**Day 5: Integration**
```bash
# Tasks:
# - Connect UI với backend
# - Add state management
# - Test flow

git add .
git commit -m "feat(ai-chat): integrate UI with backend and state management"
git push origin feature/ai-chat-ui

# Create PR: feature/ai-chat-ui → develop
```

---

#### Week 3: Backend Logic

**Day 1-3: Convex Functions**
```bash
# Branch: feature/ai-chat-backend
git checkout develop
git pull origin develop
git checkout -b feature/ai-chat-backend

# Tasks:
# - Implement convex/ai.ts
# - Add sendMessage action
# - Add getConversation query
# - Add generateItinerary action

git add .
git commit -m "feat(ai-chat): implement Convex backend functions"
git push origin feature/ai-chat-backend
```

**Day 4-5: Integration & Testing**
```bash
# Tasks:
# - Connect frontend với backend
# - Add error handling
# - Add loading states
# - Test end-to-end

git add .
git commit -m "feat(ai-chat): complete backend integration and testing"
git push origin feature/ai-chat-backend

# Create PR: feature/ai-chat-backend → develop
```

---

#### Week 4: Polish & Final Integration

**Day 1-2: State Management**
```bash
# Branch: feature/ai-chat-integration
git checkout develop
git pull origin develop
git checkout -b feature/ai-chat-integration

# Tasks:
# - Create store/useAIChatStore.ts
# - Integrate với trip store
# - Add real-time updates

git add .
git commit -m "feat(ai-chat): add state management and real-time updates"
git push origin feature/ai-chat-integration
```

**Day 3-4: Final Polish**
```bash
# Tasks:
# - UI/UX improvements
# - Performance optimization
# - Error handling
# - Documentation

git add .
git commit -m "feat(ai-chat): final polish and optimizations"
git push origin feature/ai-chat-integration

# Create PR: feature/ai-chat-integration → develop
```

**Day 5: Testing & Release**
```bash
# Final testing
# Create release branch
git checkout develop
git checkout -b release/v1.1.0-ai-chat

# Test everything
# Merge to main when ready
```

---

## 📊 TRACKING PROGRESS

### Sử dụng GitHub Projects hoặc Jira

**Columns**:
- 📋 Backlog
- 🔄 In Progress
- 👀 Review
- ✅ Done

**Labels**:
- `feature`
- `bugfix`
- `hotfix`
- `documentation`
- `priority-high`
- `priority-medium`
- `priority-low`

---

## 🚨 QUY TẮC QUAN TRỌNG

### 1. Không bao giờ commit trực tiếp vào:
- ❌ `main` branch
- ❌ `develop` branch (trừ hotfix)

### 2. Luôn:
- ✅ Pull trước khi bắt đầu work
- ✅ Commit thường xuyên với message rõ ràng
- ✅ Push thường xuyên
- ✅ Tạo PR để merge
- ✅ Review code trước khi merge

### 3. Khi có conflict:
- ✅ Rebase thay vì merge (cho feature branches)
- ✅ Resolve conflicts cẩn thận
- ✅ Test sau khi resolve

### 4. Trước khi merge:
- ✅ Code đã được review
- ✅ Tests pass
- ✅ No console errors
- ✅ Documentation updated

---

## 📈 MILESTONE TRACKING

### Milestone 1: AI Chat Module (4 tuần)
- [ ] Week 1: Setup & Infrastructure
- [ ] Week 2: UI Components
- [ ] Week 3: Backend Logic
- [ ] Week 4: Integration & Polish

### Milestone 2: Enhance Existing Features (3 tuần)
- [ ] Improve Search
- [ ] Enhance Planning
- [ ] Improve Booking

### Milestone 3: Additional Features (3 tuần)
- [ ] Analytics Dashboard
- [ ] Notifications
- [ ] Offline Mode

---

*Tài liệu này mô tả chi tiết quy trình phát triển và Git workflow cho Travel Tour App.*

