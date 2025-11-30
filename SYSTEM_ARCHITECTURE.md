# 🏗️ Kiến Trúc Hệ Thống Travel Tour App

## 📋 Mục Lục
1. [Tổng Quan Kiến Trúc](#tổng-quan-kiến-trúc)
2. [Cấu Trúc Thư Mục](#cấu-trúc-thư-mục)
3. [Các Module Chính](#các-module-chính)
4. [Database Schema](#database-schema)
5. [State Management](#state-management)
6. [API Integrations](#api-integrations)
7. [UX Flows](#ux-flows)
8. [Missing Modules](#missing-modules)

---

## 🎯 Tổng Quan Kiến Trúc

### Tech Stack
- **Frontend**: React Native (Expo) + TypeScript
- **Backend**: Convex (Real-time database & functions)
- **Authentication**: Clerk
- **State Management**: Zustand
- **Routing**: Expo Router (File-based)
- **Styling**: StyleSheet + Platform-specific styles

### Kiến Trúc Tổng Quan

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Mobile/Web)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Expo App   │  │   Zustand    │  │  Components  │   │
│  │   (React)    │  │   Store      │  │   & Screens  │   │
│  └──────────────┘  └──────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────┘
                          │
                          │ HTTP/WebSocket
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    BACKEND (Convex)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Queries    │  │  Mutations   │  │   Actions    │   │
│  │  (Read)      │  │  (Write)     │  │  (External)  │   │
│  └──────────────┘  └──────────────┘  └──────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │         Real-time Database (Convex DB)           │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                          │
                          │ API Calls
                          ▼
┌─────────────────────────────────────────────────────────┐
│              EXTERNAL SERVICES                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │  Clerk   │  │ Amadeus  │  │TripAdvisor│ │OpenWeather│ │
│  │  (Auth)  │  │  (Travel)│  │(Attractions)│ │ (Weather) │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
│  ┌──────────┐  ┌──────────┐                            │
│  │  VNPay   │  │   MoMo   │                            │
│  │(Payment) │  │(Payment) │                            │
│  └──────────┘  └──────────┘                            │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Cấu Trúc Thư Mục

### Cấu Trúc Hiện Tại (Chuẩn)

```
travel-tour/
├── app/                          # Expo Router - File-based routing
│   ├── _layout.tsx              # Root layout
│   ├── index.tsx                 # Entry point (redirect)
│   ├── (auth)/                   # Authentication group
│   │   ├── _layout.tsx          # Auth layout
│   │   ├── login.tsx             # Login/Register screen
│   │   └── reset-password.tsx    # Password reset
│   ├── (tabs)/                   # Main app tabs
│   │   ├── _layout.tsx          # Tab navigation layout
│   │   ├── index.tsx             # Home screen (wrapper)
│   │   ├── index.web.tsx         # Home web UI
│   │   ├── index.mobile.tsx      # Home mobile UI
│   │   ├── explore.tsx           # Explore screen (wrapper)
│   │   ├── explore.web.tsx       # Explore web UI
│   │   ├── explore.mobile.tsx    # Explore mobile UI
│   │   ├── planning.tsx          # Planning screen (wrapper)
│   │   ├── planning.web.tsx      # Planning web UI
│   │   ├── planning.mobile.tsx   # Planning mobile UI
│   │   ├── profile.tsx            # Profile screen (wrapper)
│   │   ├── profile.web.tsx        # Profile web UI
│   │   ├── profile.mobile.tsx     # Profile mobile UI
│   │   └── ai-chat.tsx            # ⚠️ MISSING - AI Chat screen
│   ├── booking.tsx                # Booking flow screen
│   └── sso-callback.tsx           # OAuth callback handler
│
├── convex/                        # Backend (Convex)
│   ├── schema.ts                  # Database schema
│   ├── users.ts                   # User management functions
│   ├── trips.ts                   # Trip management functions
│   ├── bookings.ts                # Booking management functions
│   ├── payments.ts                # Payment processing functions
│   ├── api.ts                     # External API integrations
│   └── ai.ts                      # ⚠️ MISSING - AI functions
│
├── store/                         # Zustand state management
│   ├── useAuthStore.ts            # Authentication state
│   ├── useTripStore.ts            # Trip state
│   └── useAIChatStore.ts          # ⚠️ MISSING - AI Chat state
│
├── services/                      # External service integrations
│   ├── apiService.ts              # API service (Amadeus, TripAdvisor)
│   ├── paymentService.ts          # Payment service (VNPay, MoMo)
│   └── aiService.ts               # ⚠️ MISSING - AI service
│
├── components/                    # Reusable UI components
│   ├── ui/                        # Base UI components
│   │   ├── icon-symbol.tsx
│   │   ├── toast.tsx
│   │   └── collapsible.tsx
│   ├── ai/                        # ⚠️ MISSING - AI components
│   │   ├── chat-message.tsx
│   │   ├── recommendation-card.tsx
│   │   ├── quick-actions.tsx
│   │   └── quick-suggestions.tsx
│   └── [other components]
│
├── constants/                     # Constants & configuration
│   └── theme.ts                   # Theme colors, styles
│
├── hooks/                         # Custom React hooks
│   ├── use-color-scheme.ts
│   └── use-theme-color.ts
│
├── types/                         # TypeScript type definitions
│
└── styles/                        # Global styles
    └── auth.styles.ts
```

---

## 📦 Các Module Chính

### Module Dependency Graph

```
┌─────────────────────────────────────────────────────────┐
│ 1. Authentication & User Management (Foundation)         │
│    └─> Required by ALL modules                          │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ 2. Trip      │  │ 3. Explore   │  │ 4. Home     │
│ Management   │  │ & Search     │  │ Dashboard   │
└──────────────┘  └──────────────┘  └──────────────┘
        │                 │                 │
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ 5. Planning  │  │ 6. Booking   │  │ 7. Profile   │
│ Module       │  │ Module      │  │ Module       │
└──────────────┘  └──────────────┘  └──────────────┘
        │                 │
        │                 │
        ▼                 ▼
┌──────────────┐  ┌──────────────┐
│ 8. Payment  │  │ 9. AI Chat   │ ⚠️ MISSING
│ Module       │  │ Module       │
└──────────────┘  └──────────────┘
```

### 1. 🔐 Module Authentication & User Management
**Status**: ✅ Hoàn thành  
**Priority**: ⭐⭐⭐⭐⭐ (Foundation - Required by all)

**Files**:
- `app/(auth)/login.tsx` - Login/Register UI
- `app/(auth)/reset-password.tsx` - Password reset
- `app/sso-callback.tsx` - OAuth callback handler
- `store/useAuthStore.ts` - Auth state management
- `convex/users.ts` - User CRUD operations
- `app/(tabs)/profile.tsx` - Profile management UI

**Functions**:
- ✅ `createUser` - Tạo user mới trong Convex
- ✅ `getUser` - Lấy thông tin user
- ✅ `updateUserName` - Cập nhật tên
- ✅ `updatePreferences` - Cập nhật preferences
- ✅ `addSearchHistory` - Lưu lịch sử tìm kiếm
- ✅ `getSearchHistory` - Lấy lịch sử tìm kiếm

**Database Tables**:
- `users`: clerkId, email, name, avatar, preferences, searchHistory

---

### 2. 🗺️ Module Explore & Search
**Status**: ✅ Hoàn thành (cơ bản)  
**Priority**: ⭐⭐⭐⭐

**Files**:
- `app/(tabs)/explore.tsx` - Wrapper
- `app/(tabs)/explore.web.tsx` - Web UI
- `app/(tabs)/explore.mobile.tsx` - Mobile UI
- `services/apiService.ts` - API integration service
- `convex/api.ts` - External API functions

**Functions**:
- ✅ Search destinations, hotels, restaurants, attractions
- ✅ Filter by preferences, budget, duration
- ✅ Display popular destinations
- ⚠️ Currently using mock data (needs real API integration)

**Database Tables**:
- `searchCache`: Cache search results

**Needs Improvement**:
- Real API integration (Amadeus, TripAdvisor)
- Advanced filters
- Map integration

---

### 3. ✈️ Module Trip Management
**Status**: ✅ Hoàn thành  
**Priority**: ⭐⭐⭐⭐⭐ (Core feature)

**Files**:
- `convex/trips.ts` - Trip CRUD operations
- `store/useTripStore.ts` - Trip state management

**Functions**:
- ✅ `createTrip` - Tạo chuyến đi mới
- ✅ `getUserTrips` - Lấy trips của user
- ✅ `getTrip` - Lấy trip theo ID
- ✅ `updateItinerary` - Cập nhật lịch trình
- ✅ `updateTripStatus` - Cập nhật trạng thái
- ✅ `shareTrip` - Chia sẻ chuyến đi

**Database Tables**:
- `trips`: userId, title, destination, startDate, endDate, budget, status, itinerary, participants, isShared

**Trip Statuses**:
- `planning` - Đang lên kế hoạch
- `confirmed` - Đã xác nhận
- `ongoing` - Đang diễn ra
- `completed` - Hoàn thành
- `cancelled` - Đã hủy

---

### 4. 📅 Module Planning
**Status**: ✅ Hoàn thành  
**Priority**: ⭐⭐⭐⭐

**Files**:
- `app/(tabs)/planning.tsx` - Wrapper
- `app/(tabs)/planning.web.tsx` - Web UI
- `app/(tabs)/planning.mobile.tsx` - Mobile UI

**Features**:
- ✅ Day-by-day itinerary planning
- ✅ Add/Edit/Delete activities
- ✅ Activity types: attraction, restaurant, hotel, transport
- ✅ Time and cost management
- ✅ Create trip modal
- ✅ Add activity modal

**Needs Improvement**:
- Drag & drop to reorder activities
- Auto-suggest activities based on location
- Map view for itinerary
- Route optimization

---

### 5. 🏠 Module Home Dashboard
**Status**: ✅ Hoàn thành  
**Priority**: ⭐⭐⭐⭐

**Files**:
- `app/(tabs)/index.tsx` - Wrapper
- `app/(tabs)/index.web.tsx` - Web UI
- `app/(tabs)/index.mobile.tsx` - Mobile UI

**Features**:
- ✅ Personalized greeting
- ✅ Quick search bar
- ✅ Upcoming trips display
- ✅ Popular destinations
- ✅ Quick actions
- ✅ Top navigation (web)
- ✅ Location autocomplete

**Needs Improvement**:
- Customizable widgets
- Weather notifications
- Event calendar

---

### 6. 📋 Module Booking
**Status**: ✅ Hoàn thành (cơ bản)  
**Priority**: ⭐⭐⭐⭐

**Files**:
- `convex/bookings.ts` - Booking operations
- `app/booking.tsx` - Booking flow UI

**Functions**:
- ✅ `createBooking` - Tạo booking
- ✅ `getTripBookings` - Lấy bookings của trip
- ✅ `updateBookingStatus` - Cập nhật trạng thái booking

**Database Tables**:
- `bookings`: tripId, type, provider, status, paymentInfo, bookingDate

**Booking Types**:
- `hotel` - Khách sạn
- `flight` - Chuyến bay
- `attraction` - Điểm tham quan
- `restaurant` - Nhà hàng
- `transport` - Di chuyển

**Needs Improvement**:
- Real booking provider integration
- Email confirmations
- Better booking management UI

---

### 7. 💳 Module Payment
**Status**: ✅ Hoàn thành  
**Priority**: ⭐⭐⭐⭐

**Files**:
- `convex/payments.ts` - Payment processing
- `services/paymentService.ts` - Payment service

**Functions**:
- ✅ `createPayment` - Tạo payment
- ✅ `getPaymentsByBooking` - Lấy payments của booking
- ✅ `getPaymentsByUser` - Lấy payments của user
- ✅ `processVNPayWebhook` - Xử lý VNPay webhook
- ✅ `getPaymentSummary` - Thống kê thanh toán

**Database Tables**:
- `payments`: userId, bookingId, amount, paymentMethod, status, transactionId

**Payment Methods**:
- `vnpay` - VNPay (✅ Integrated)
- `momo` - MoMo (⚠️ Mock)
- `bank_transfer` - Chuyển khoản (⚠️ Mock)

---

### 8. 👤 Module Profile
**Status**: ✅ Hoàn thành  
**Priority**: ⭐⭐⭐

**Files**:
- `app/(tabs)/profile.tsx` - Wrapper
- `app/(tabs)/profile.web.tsx` - Web UI
- `app/(tabs)/profile.mobile.tsx` - Mobile UI

**Features**:
- ✅ User profile display
- ✅ Stats (trips, destinations, ratings)
- ✅ Menu items (trips, favorites, bookings, settings, help, about)
- ✅ Preferences display
- ✅ Recent trips
- ✅ Logout

---

### 9. 🤖 Module AI Chat & Recommendation ⚠️ MISSING
**Status**: ❌ Chưa implement  
**Priority**: ⭐⭐⭐⭐⭐ (HIGH PRIORITY)

**Missing Files**:
- `app/(tabs)/ai-chat.tsx` - AI Chat screen
- `app/(tabs)/ai-chat.web.tsx` - AI Chat web UI
- `app/(tabs)/ai-chat.mobile.tsx` - AI Chat mobile UI
- `components/ai/chat-message.tsx` - Chat message component
- `components/ai/recommendation-card.tsx` - Recommendation card
- `components/ai/quick-actions.tsx` - Quick actions component
- `components/ai/quick-suggestions.tsx` - Quick suggestions
- `convex/ai.ts` - AI backend functions
- `services/aiService.ts` - AI service integration
- `store/useAIChatStore.ts` - AI Chat state management

**Required Functions** (to implement):
- `sendMessage` - Gửi message đến AI
- `generateItinerary` - Tạo lịch trình từ AI
- `getConversation` - Lấy conversation history
- `getUserConversations` - Lấy tất cả conversations của user

**Required Database Tables** (to add to schema):
- `aiConversations`: userId, messages[], recommendations[], createdAt
- `aiRecommendations`: conversationId, type, data, createdAt

**Dependencies**:
- OpenAI SDK hoặc Anthropic SDK

---

### 10. 📊 Module Analytics
**Status**: ⚠️ Schema có sẵn, chưa implement UI  
**Priority**: ⭐⭐

**Database Tables**:
- `analytics`: events, user tracking (schema ready)

**Needs Implementation**:
- Analytics UI
- Admin dashboard
- Event tracking implementation

---

## 🗄️ Database Schema

### Schema Definition (`convex/schema.ts`)

```typescript
// Users Table
users: {
  clerkId: string,
  email: string,
  name?: string,
  avatar?: string,
  preferences: {
    budget?: number,
    interests: string[], // ["beach", "culture", "adventure"]
    currency?: string, // "VND", "USD"
    language?: string, // "vi", "en"
  },
  searchHistory: string[],
  createdAt: number,
  updatedAt: number,
}

// Trips Table
trips: {
  userId: Id<"users">,
  title: string,
  destination: string,
  startDate: string,
  endDate: string,
  budget: number,
  status: "planning" | "confirmed" | "ongoing" | "completed" | "cancelled",
  itinerary: DayPlan[],
  participants: Id<"users">[],
  isShared: boolean,
  shareLink?: string,
  createdAt: number,
  updatedAt: number,
}

// Bookings Table
bookings: {
  tripId: Id<"trips">,
  userId: Id<"users">,
  type: "hotel" | "flight" | "attraction" | "restaurant" | "transport",
  provider: string,
  providerId: string,
  status: "pending" | "confirmed" | "cancelled" | "completed",
  bookingDate: string,
  checkInDate?: string,
  checkOutDate?: string,
  amount: number,
  currency: string,
  paymentInfo?: object,
  createdAt: number,
  updatedAt: number,
}

// Payments Table
payments: {
  userId: Id<"users">,
  bookingId: Id<"bookings">,
  amount: number,
  currency: string,
  paymentMethod: "vnpay" | "momo" | "bank_transfer",
  status: "pending" | "completed" | "failed" | "refunded",
  transactionId: string,
  vnpayResponse?: object,
  createdAt: number,
  updatedAt: number,
}

// Search Cache Table
searchCache: {
  query: string,
  filters: object,
  results: object[],
  expiresAt: number,
  createdAt: number,
}

// Analytics Table (Schema ready, not used)
analytics: {
  userId?: Id<"users">,
  event: string,
  data: object,
  timestamp: number,
}

// ⚠️ MISSING: AI Conversations Table
aiConversations: {
  userId: Id<"users">,
  messages: Array<{
    role: "user" | "assistant",
    content: string,
    timestamp: number,
  }>,
  recommendations: Array<{
    type: string,
    data: object,
    timestamp: number,
  }>,
  createdAt: number,
  updatedAt: number,
}

// ⚠️ MISSING: AI Recommendations Table
aiRecommendations: {
  conversationId: Id<"aiConversations">,
  type: "destination" | "hotel" | "restaurant" | "attraction",
  data: object,
  score: number,
  createdAt: number,
}
```

---

## 🔄 State Management

### Zustand Stores

#### 1. `useAuthStore` (`store/useAuthStore.ts`)
```typescript
interface AuthState {
  user: ClerkUser | null;
  isAuthenticated: boolean;
  setUser: (user: ClerkUser | null) => void;
  logout: () => void;
}
```

#### 2. `useTripStore` (`store/useTripStore.ts`)
```typescript
interface TripState {
  trips: Trip[];
  currentTrip: Trip | null;
  setTrips: (trips: Trip[]) => void;
  setCurrentTrip: (trip: Trip | null) => void;
}
```

#### 3. ⚠️ MISSING: `useAIChatStore` (`store/useAIChatStore.ts`)
```typescript
interface AIChatState {
  conversations: AIConversation[];
  currentConversation: AIConversation | null;
  isLoading: boolean;
  setConversations: (conversations: AIConversation[]) => void;
  setCurrentConversation: (conversation: AIConversation | null) => void;
  addMessage: (message: Message) => void;
  setLoading: (loading: boolean) => void;
}
```

---

## 🔌 API Integrations

### External APIs

#### 1. Clerk (Authentication)
- **Purpose**: User authentication & management
- **Integration**: `@clerk/clerk-expo`
- **Status**: ✅ Integrated

#### 2. Amadeus Travel API
- **Purpose**: Hotels, flights, location data
- **Status**: ⚠️ Schema ready, using mock data
- **Endpoints Needed**:
  - Hotel search
  - Flight search
  - City codes

#### 3. TripAdvisor API
- **Purpose**: Attractions, restaurants, reviews
- **Status**: ⚠️ Schema ready, using mock data
- **Endpoints Needed**:
  - Attractions search
  - Restaurant search
  - Reviews

#### 4. OpenWeatherMap API
- **Purpose**: Weather data
- **Status**: ⚠️ Schema ready, not integrated
- **Endpoints Needed**:
  - Current weather
  - Forecast
  - Alerts

#### 5. VNPay (Payment)
- **Purpose**: Payment processing
- **Status**: ✅ Integrated
- **Features**:
  - Payment gateway
  - Webhook handling
  - Hash verification

#### 6. MoMo (Payment)
- **Purpose**: Mobile wallet payment
- **Status**: ⚠️ Mock implementation
- **Needs**: Real API integration

#### 7. ⚠️ MISSING: OpenAI/Anthropic API
- **Purpose**: AI chat & recommendations
- **Status**: ❌ Not integrated
- **Needs**: 
  - API key setup
  - Service implementation
  - Error handling
  - Rate limiting

---

## 🎨 UX Flows

### 1. Authentication Flow

#### 1.1 Email/Password Authentication
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Login Screen (app/(auth)/login.tsx)                 │
│   - User enters email & password                             │
│   - Click "Đăng nhập" button                                 │
│   - Validation: Check email format, password length         │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Clerk Authentication                                │
│   - Call Clerk signIn() API                                  │
│   - Clerk validates credentials                              │
│   - Returns session token if valid                           │
│   - Error: Show error message if invalid                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Create/Update User in Convex                        │
│   - Get user data from Clerk (id, email, name, avatar)     │
│   - Call convex/users.createUser mutation                    │
│   - If user exists: Update name/avatar if changed            │
│   - If new user: Create user with default preferences       │
│   - Store user ID in Zustand (useAuthStore)                 │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Redirect to Home                                    │
│   - Router.replace('/(tabs)')                               │
│   - Load user trips from Convex                              │
│   - Display personalized greeting                            │
└─────────────────────────────────────────────────────────────┘
```

#### 1.2 Google OAuth Flow
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Login Screen                                         │
│   - User clicks "Đăng nhập với Google" button               │
│   - Call Clerk startSSOFlow({ strategy: "oauth_google" })   │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: OAuth Redirect                                       │
│   - Redirect to Google OAuth consent screen                  │
│   - User grants permissions                                  │
│   - Google redirects back to app/sso-callback.tsx           │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: SSO Callback Handler (app/sso-callback.tsx)         │
│   - Receive OAuth code from Google                           │
│   - Exchange code for session with Clerk                     │
│   - Get user data from Clerk                                 │
│   - Extract: email, fullName, firstName, lastName, imageUrl  │
│   - Build name: fullName || firstName + lastName            │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Sync User to Convex                                 │
│   - Call convex/users.createUser with:                      │
│     * clerkId: user.id                                       │
│     * email: user.emailAddresses[0]                         │
│     * name: extracted name                                   │
│     * avatar: user.imageUrl                                  │
│   - If existing: Update name/avatar if changed               │
│   - If new: Create with default preferences                  │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Redirect to Home                                    │
│   - Router.replace('/(tabs)')                               │
│   - Set user in useAuthStore                                 │
│   - Load user data                                           │
└─────────────────────────────────────────────────────────────┘
```

#### 1.3 Facebook OAuth Flow
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Login Screen                                         │
│   - User clicks "Đăng nhập với Facebook" button             │
│   - Call Clerk startSSOFlow({ strategy: "oauth_facebook" })  │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2-5: Same as Google OAuth Flow                          │
│   (Steps 2-5 identical to Google OAuth)                      │
└─────────────────────────────────────────────────────────────┘
```

#### 1.4 Registration Flow
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Login Screen - Switch to Register                    │
│   - User clicks "Đăng ký" tab                                │
│   - Enter: email, password, confirm password                 │
│   - Click "Đăng ký" button                                   │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Clerk Sign Up                                        │
│   - Call Clerk signUp.create()                              │
│   - Clerk sends verification email                           │
│   - Show "Check email" message                               │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Email Verification                                   │
│   - User enters verification code from email                 │
│   - Call signUp.attemptEmailAddressVerification()            │
│   - If valid: Session created                                │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4-5: Same as Login Flow (Steps 3-4)                    │
│   - Create user in Convex                                    │
│   - Redirect to Home                                         │
└─────────────────────────────────────────────────────────────┘
```

---

### 2. Trip Planning Flow

#### 2.1 Create New Trip
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Planning Screen (app/(tabs)/planning.tsx)           │
│   - User sees empty state or existing trips                  │
│   - Click "Tạo chuyến đi" button                             │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Create Trip Modal                                    │
│   - Modal opens (planning.web.tsx / planning.mobile.tsx)    │
│   - Form fields:                                             │
│     * Tên chuyến đi (TextInput)                              │
│     * Điểm đến (TextInput)                                   │
│     * Ngày bắt đầu (DatePicker on web, TextInput on mobile) │
│     * Ngày kết thúc (DatePicker on web, TextInput on mobile)│
│     * Ngân sách (Numeric TextInput)                          │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Validation                                           │
│   - Check: All fields filled                                 │
│   - Check: End date > Start date                            │
│   - Check: Budget > 0                                        │
│   - Show error messages if invalid                           │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Save Trip                                            │
│   - User clicks "Tạo" button                                 │
│   - Call convex/trips.createTrip mutation                    │
│   - Parameters:                                              │
│     * userId: convexUser._id                                 │
│     * title: form.title                                      │
│     * destination: form.destination                           │
│     * startDate: form.startDate                              │
│     * endDate: form.endDate                                  │
│     * budget: parseFloat(form.budget)                        │
│   - Status: "planning"                                       │
│   - Itinerary: [] (empty)                                    │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Update State & UI                                    │
│   - Trip created in Convex database                          │
│   - Real-time update via Convex subscription                 │
│   - useTripStore.setCurrentTrip(newTrip)                     │
│   - Modal closes                                             │
│   - Planning screen shows new trip                           │
│   - Day tabs appear (calculated from dates)                 │
└─────────────────────────────────────────────────────────────┘
```

#### 2.2 Add Activity to Trip
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Planning Screen - Select Trip                        │
│   - User selects a trip from list                            │
│   - Trip details displayed                                   │
│   - Day tabs shown (Day 1, Day 2, ...)                      │
│   - User selects a day tab                                   │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Activities List                                      │
│   - Activities for selected day displayed                   │
│   - User clicks "Thêm hoạt động" button                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Add Activity Modal                                   │
│   - Modal opens                                              │
│   - Form fields:                                             │
│     * Tên hoạt động (TextInput)                              │
│     * Loại hoạt động (Type selector: 🏛️ 🍽️ 🏨 🚗)         │
│     * Địa điểm (TextInput)                                   │
│     * Thời gian (TimePicker on web, TextInput on mobile)    │
│     * Thời lượng phút (Numeric TextInput)                   │
│     * Chi phí VND (Numeric TextInput, optional)              │
│     * Mô tả (Multiline TextInput, optional)                 │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Validation                                           │
│   - Check: Name, location, time, duration filled            │
│   - Check: Duration > 0                                      │
│   - Check: Cost >= 0 (if provided)                          │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Save Activity                                        │
│   - User clicks "Thêm" button                                 │
│   - Call convex/trips.updateItinerary mutation               │
│   - Find day in itinerary array                              │
│   - Add new activity to day.activities[]                     │
│   - Activity structure:                                      │
│     {                                                        │
│       id: generateId(),                                      │
│       name: form.name,                                       │
│       type: form.type,                                       │
│       location: { name: form.location, ... },               │
│       time: form.time,                                       │
│       duration: parseInt(form.duration),                     │
│       cost: form.cost ? parseFloat(form.cost) : undefined,  │
│       description: form.description                          │
│     }                                                        │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 6: Update UI                                            │
│   - Real-time update via Convex subscription                 │
│   - Activity appears in activities list                      │
│   - Modal closes                                             │
│   - Activity card displayed with:                            │
│     * Icon based on type                                     │
│     * Name, location, time, duration                         │
│     * Cost (if provided)                                     │
│     * Edit/Delete buttons                                    │
└─────────────────────────────────────────────────────────────┘
```

#### 2.3 Edit Activity
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Activity Card                                        │
│   - User clicks "Sửa" button on activity card                │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Edit Modal                                           │
│   - Same modal as Add Activity                               │
│   - Pre-filled with existing activity data                   │
│   - User modifies fields                                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Save Changes                                         │
│   - Call convex/trips.updateItinerary                        │
│   - Find activity by ID in itinerary                         │
│   - Update activity object                                   │
│   - Real-time UI update                                      │
└─────────────────────────────────────────────────────────────┘
```

#### 2.4 Delete Activity
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Activity Card                                        │
│   - User clicks "Xóa" button                                 │
│   - Show confirmation dialog                                 │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Confirm Deletion                                     │
│   - User confirms deletion                                   │
│   - Call convex/trips.updateItinerary                       │
│   - Remove activity from day.activities[]                    │
│   - Real-time UI update                                      │
│   - Activity removed from list                               │
└─────────────────────────────────────────────────────────────┘
```

---

### 3. Booking Flow

#### 3.1 Search & Select Item
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Explore/Search Screen                                │
│   - User searches for: destination, hotel, flight, etc.     │
│   - Filters applied: budget, dates, preferences             │
│   - Results displayed as cards                               │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: View Item Details                                    │
│   - User clicks on a result card                            │
│   - Item details shown:                                      │
│     * Name, location, images                                 │
│     * Price, ratings, reviews                                │
│     * Availability, amenities                                │
│   - User clicks "Đặt ngay" or "Xem chi tiết" button         │
└─────────────────────────────────────────────────────────────┘
```

#### 3.2 Booking Screen
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Navigate to Booking (app/booking.tsx)              │
│   - Router.push('/booking', { item, type, tripId })         │
│   - Booking screen loads                                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Booking Form                                         │
│   - Display item summary                                     │
│   - Form fields (depends on type):                           │
│     * Hotel: Check-in/out dates, guests, rooms             │
│     * Flight: Departure/return dates, passengers            │
│     * Attraction: Date, number of tickets                    │
│     * Restaurant: Date, time, guests                        │
│     * Transport: Pickup/dropoff, passengers                 │
│   - Price calculation displayed                              │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Validation                                           │
│   - Check: All required fields filled                       │
│   - Check: Dates valid (not past, check-in < check-out)     │
│   - Check: Guests/rooms > 0                                  │
│   - Calculate total price                                    │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Create Booking                                       │
│   - User clicks "Xác nhận đặt chỗ" button                    │
│   - Call convex/bookings.createBooking mutation             │
│   - Parameters:                                              │
│     * tripId: selectedTrip._id (optional)                   │
│     * userId: convexUser._id                                │
│     * type: "hotel" | "flight" | "attraction" | ...         │
│     * provider: item.provider                                │
│     * providerId: item.id                                   │
│     * status: "pending"                                      │
│     * bookingDate: current date                              │
│     * amount: calculatedPrice                               │
│     * currency: "VND"                                        │
│   - Booking created with status "pending"                   │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Payment Selection                                    │
│   - Show payment method options:                             │
│     * VNPay (✅ Available)                                   │
│     * MoMo (⚠️ Mock)                                         │
│     * Bank Transfer (⚠️ Mock)                               │
│   - User selects payment method                              │
│   - User clicks "Thanh toán" button                         │
└─────────────────────────────────────────────────────────────┘
```

#### 3.3 Payment Processing
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Create Payment                                       │
│   - Call convex/payments.createPayment mutation              │
│   - Parameters:                                              │
│     * userId: convexUser._id                                │
│     * bookingId: booking._id                                │
│     * amount: booking.amount                                 │
│     * currency: "VND"                                        │
│     * paymentMethod: selectedMethod                          │
│     * status: "pending"                                      │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Process Payment (depends on method)                  │
│                                                               │
│   IF VNPay:                                                  │
│   - Call services/paymentService.createVNPayPayment()       │
│   - Generate payment URL with hash signature                 │
│   - Redirect to VNPay payment page                          │
│   - User completes payment on VNPay                           │
│   - VNPay redirects back with response code                  │
│   - Webhook handler processes result                         │
│                                                               │
│   IF MoMo (Mock):                                            │
│   - Show mock payment UI                                     │
│   - Simulate payment success                                 │
│                                                               │
│   IF Bank Transfer (Mock):                                   │
│   - Show bank account details                                │
│   - User confirms transfer                                   │
│   - Status set to "pending" (manual verification)            │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Payment Webhook (VNPay)                             │
│   - VNPay sends webhook to convex/payments.processVNPayWebhook│
│   - Verify hash signature                                    │
│   - Update payment status:                                   │
│     * "00" → "completed"                                     │
│     * Other codes → "failed"                                │
│   - Update booking status: "confirmed"                       │
│   - Real-time UI update                                      │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Payment Success Screen                               │
│   - Show success message                                     │
│   - Display booking confirmation                             │
│   - Show booking details                                     │
│   - Options:                                                 │
│     * "Xem chuyến đi" → Navigate to trip                    │
│     * "Về trang chủ" → Navigate to home                     │
│     * "Đặt thêm" → Navigate to explore                       │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Update Trip (if linked)                              │
│   - If booking.tripId exists:                               │
│     * Add booking reference to trip                         │
│     * Update trip budget tracking                            │
│     * Show booking in trip itinerary                         │
└─────────────────────────────────────────────────────────────┘
```

---

### 4. ⚠️ MISSING: AI Chat Flow

#### 4.1 Start AI Conversation
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Navigate to AI Chat                                 │
│   - User clicks AI Chat tab (app/(tabs)/ai-chat.tsx)        │
│   - Screen loads with:                                       │
│     * Empty state or conversation history                    │
│     * Input field at bottom                                  │
│     * Quick suggestions (if new conversation)                │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Quick Suggestions (Optional)                         │
│   - Display suggested prompts:                              │
│     * "Gợi ý điểm đến cho kỳ nghỉ 3 ngày ở Đà Nẵng"        │
│     * "Lập kế hoạch du lịch Phú Quốc"                       │
│     * "Khách sạn tốt ở Hà Nội giá dưới 2 triệu"             │
│   - User can click suggestion or type custom message        │
└─────────────────────────────────────────────────────────────┘
```

#### 4.2 Send Message & Get AI Response
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: User Input                                           │
│   - User types message in input field                        │
│   - Or selects quick suggestion                              │
│   - Click "Gửi" button or press Enter                        │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Add User Message to UI                              │
│   - Message appears in chat as user message bubble          │
│   - Show typing indicator                                    │
│   - Disable input while processing                           │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Send to Backend                                      │
│   - Call convex/ai.sendMessage action                       │
│   - Parameters:                                              │
│     * userId: convexUser._id                                │
│     * message: userInput                                     │
│     * conversationId: currentConversation?._id (optional)    │
│   - Action calls services/aiService.sendMessage()            │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: AI Service Processing                               │
│   - services/aiService.sendMessage():                        │
│     * Build context prompt with:                             │
│       - User preferences (from convexUser.preferences)      │
│       - User's past trips                                    │
│       - Current conversation history                         │
│     * Call OpenAI/Anthropic API                              │
│     * Parse AI response                                      │
│     * Extract recommendations (if any)                       │
│     * Return: { message, recommendations[] }                │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Save to Database                                     │
│   - Create/Update aiConversations document                   │
│   - Add user message to messages[]                           │
│   - Add AI response to messages[]                            │
│   - Save recommendations to aiRecommendations[]             │
│   - Update conversation.updatedAt                            │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 6: Display AI Response                                  │
│   - Real-time update via Convex subscription                 │
│   - AI message appears                                     │
│   - Recommendations displayed as cards (if any)              │
│   - Quick actions shown below response                       │
│   - Re-enable input field                                    │
└─────────────────────────────────────────────────────────────┘
```

#### 4.3 Recommendation Cards
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Display Recommendations                              │
│   - Each recommendation shown as card:                       │
│     * components/ai/recommendation-card.tsx                 │
│   - Card contains:                                           │
│     * Image/Icon                                             │
│     * Name/Title                                             │
│     * Location                                               │
│     * Price (if available)                                   │
│     * Rating (if available)                                  │
│     * Brief description                                      │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: User Interaction with Recommendation               │
│   - User can:                                                │
│     * Click card → View details                             │
│     * Click "Thêm vào chuyến đi" → Add to trip              │
│     * Click "Đặt ngay" → Start booking flow                  │
│     * Click "Lưu" → Save to favorites                        │
└─────────────────────────────────────────────────────────────┘
```

#### 4.4 Quick Actions
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Display Quick Actions                                │
│   - components/ai/quick-actions.tsx                         │
│   - Actions shown below AI response:                         │
│     * "Thêm vào chuyến đi" → Add recommendation to trip     │
│     * "Tạo lịch trình" → Generate full itinerary            │
│     * "Tìm kiếm tương tự" → Search for similar items        │
│     * "Hỏi thêm" → Suggest follow-up questions               │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Execute Quick Action                                 │
│                                                               │
│   IF "Thêm vào chuyến đi":                                   │
│   - Show trip selector (if multiple trips)                   │
│   - Show day selector                                      │
│   - Call convex/trips.updateItinerary                        │
│   - Add recommendation as activity                           │
│   - Show success message                                     │
│                                                               │
│   IF "Tạo lịch trình":                                       │
│   - Call convex/ai.generateItinerary action                  │
│   - AI generates day-by-day itinerary                        │
│   - Show itinerary preview modal                             │
│   - User can edit before saving                              │
│   - Save to trip when confirmed                              │
│                                                               │
│   IF "Tìm kiếm tương tự":                                    │
│   - Navigate to explore screen                               │
│   - Pre-fill search with recommendation keywords             │
│   - Show search results                                       │
│                                                               │
│   IF "Hỏi thêm":                                             │
│   - Show suggested questions                                 │
│   - User clicks question → Send as new message              │
└─────────────────────────────────────────────────────────────┘
```

#### 4.5 Generate Itinerary
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: User Requests Itinerary                             │
│   - User types: "Lập kế hoạch 3 ngày ở Đà Nẵng"            │
│   - Or clicks "Tạo lịch trình" quick action                  │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: AI Processing                                        │
│   - Call convex/ai.generateItinerary action                 │
│   - AI service:                                              │
│     * Analyzes user request                                  │
│     * Considers: dates, budget, preferences                 │
│     * Generates day-by-day plan:                            │
│       Day 1:                                                  │
│         - Morning: Activity 1                               │
│         - Afternoon: Activity 2                              │
│         - Evening: Activity 3                                │
│       Day 2: ...                                             │
│       Day 3: ...                                             │
│     * Estimates costs                                        │
│     * Suggests restaurants                                   │
│     * Suggests hotels                                        │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Display Itinerary Preview                            │
│   - Modal opens with itinerary preview                       │
│   - Show:                                                     │
│     * Day tabs                                               │
│     * Activities for each day                                │
│     * Estimated total cost                                   │
│     * Map view (optional)                                    │
│   - User can:                                                │
│     * Edit activities                                        │
│     * Reorder activities (drag & drop)                       │
│     * Add/remove activities                                  │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Save Itinerary                                       │
│   - User clicks "Lưu vào chuyến đi" button                    │
│   - If no trip: Show create trip modal first                 │
│   - If trip exists: Select trip                              │
│   - Call convex/trips.updateItinerary                       │
│   - Save full itinerary to trip                              │
│   - Show success message                                     │
│   - Navigate to planning screen                              │
└─────────────────────────────────────────────────────────────┘
```

#### 4.6 Conversation History
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Load Conversation History                           │
│   - On AI Chat screen load:                                  │
│   - Call convex/ai.getUserConversations query               │
│   - Get all conversations for user                          │
│   - Display as list (most recent first)                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Select Previous Conversation                        │
│   - User clicks on conversation from list                    │
│   - Call convex/ai.getConversation query                    │
│   - Load full conversation with messages                    │
│   - Display in chat UI                                       │
│   - User can continue conversation                           │
└─────────────────────────────────────────────────────────────┘
```

---

### 5. Home Dashboard Flow

#### 5.1 Home Screen Load
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Navigate to Home                                     │
│   - App loads or user navigates to home tab                  │
│   - Check authentication (redirect to login if not)       │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Load User Data                                       │
│   - Query convexUser from Convex                            │
│   - Query userTrips from Convex                              │
│   - Set in Zustand stores                                    │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Display Home Content                                 │
│   - Personalized greeting: "Xin chào, {userName}!"          │
│   - Quick search bar (from, to, dates, guests)               │
│   - Upcoming trips (next 3 trips)                            │
│   - Popular destinations (cached or from API)               │
│   - Quick actions: "Tạo chuyến đi", "Tìm kiếm", etc.        │
└─────────────────────────────────────────────────────────────┘
```

#### 5.2 Quick Search
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: User Enters Search Criteria                         │
│   - Fill: From location, To location, dates, guests         │
│   - Location autocomplete shows suggestions                  │
│   - User selects from suggestions or types free text         │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Submit Search                                        │
│   - User clicks "Tìm kiếm" button                            │
│   - Navigate to explore screen                               │
│   - Pre-fill search with criteria                            │
│   - Execute search                                           │
│   - Display results                                          │
└─────────────────────────────────────────────────────────────┘
```

---

### 6. Profile Management Flow

#### 6.1 View Profile
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Navigate to Profile                                  │
│   - User clicks profile tab or profile icon                  │
│   - Profile screen loads                                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Load Profile Data                                 │
│   - Query convexUser from Convex                            │
│   - Query userTrips for stats                                │
│   - Calculate:                                              │
│     * Total trips: trips.length                              │
│     * Unique destinations: Set(trips.map(t => t.destination))│
│     * Average rating: completedTrips.reduce(rating) / count  │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Display Profile                                      │
│   - Avatar (from Convex or initial)                         │
│   - Name, email                                              │
│   - Stats cards (trips, destinations, ratings)                │
│   - Menu items (trips, favorites, bookings, settings)      │
│   - Preferences chips                                        │
│   - Recent trips (completed trips, sorted by date)          │
└─────────────────────────────────────────────────────────────┘
```

#### 6.2 Edit Profile
```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Click Edit Button                                    │
│   - User clicks "Chỉnh sửa" button                           │
│   - Edit modal opens (to be implemented)                     │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Update Profile                                       │
│   - User modifies: name, avatar, preferences                │
│   - Call convex/users.updateUserName mutation                │
│   - Or call convex/users.updatePreferences mutation          │
│   - Real-time UI update                                      │
└─────────────────────────────────────────────────────────────┘
```

---

### Error Handling & Edge Cases

#### Authentication Errors
- **Invalid credentials**: Show error message, keep on login screen
- **Network error**: Show retry option, cache credentials locally
- **Email verification expired**: Allow resend verification code
- **OAuth cancelled**: Return to login screen gracefully

#### Trip Planning Errors
- **No trip selected**: Show empty state with "Create trip" CTA
- **Invalid dates**: Validate and show error before save
- **Activity conflict**: Check time overlaps, warn user
- **Network error**: Show error, allow retry, save locally if possible

#### Booking Errors
- **Item unavailable**: Show alternative or waitlist option
- **Payment failed**: Show error, allow retry with different method
- **Booking conflict**: Check dates, show conflict warning
- **Network error**: Save booking locally, sync when online

#### AI Chat Errors
- **API rate limit**: Show message, suggest retry later
- **API error**: Show friendly error, suggest rephrasing question
- **No response**: Show timeout message, allow retry
- **Network error**: Queue message, send when online

---

### Loading States

All flows should show appropriate loading states:
- **Skeleton screens** for initial data load
- **Spinner/ActivityIndicator** for actions
- **Progress bars** for multi-step processes
- **Optimistic UI updates** where possible (show changes immediately, revert on error)

---

### Success/Error Feedback

- **Toast notifications** for quick feedback
- **Modal dialogs** for important confirmations
- **In-line error messages** for form validation
- **Success screens** for completed flows (booking, payment)

---

## ⚠️ Missing Modules & Components

### High Priority (Must Implement)

#### 1. AI Chat Module ⭐⭐⭐⭐⭐
**Files to Create**:
- `app/(tabs)/ai-chat.tsx`
- `app/(tabs)/ai-chat.web.tsx`
- `app/(tabs)/ai-chat.mobile.tsx`
- `components/ai/chat-message.tsx`
- `components/ai/recommendation-card.tsx`
- `components/ai/quick-actions.tsx`
- `components/ai/quick-suggestions.tsx`
- `convex/ai.ts`
- `services/aiService.ts`
- `store/useAIChatStore.ts`

**Schema to Add**:
- `aiConversations` table
- `aiRecommendations` table

**Dependencies to Add**:
- OpenAI SDK hoặc Anthropic SDK

---

### Medium Priority (Should Implement)

#### 2. Analytics Dashboard
**Files to Create**:
- `app/(tabs)/analytics.tsx` (optional)
- Analytics UI components

**Implementation Needed**:
- Event tracking
- Analytics dashboard UI
- Admin dashboard

#### 3. Notifications Module
**Files to Create**:
- `services/notificationService.ts`
- Notification components

**Features**:
- Push notifications setup
- Trip reminders
- Weather alerts
- Booking confirmations

---

### Low Priority (Nice to Have)

#### 4. Offline Mode
**Implementation**:
- Offline data storage
- Sync when online
- Offline itinerary view

#### 5. Social Features
**Features**:
- Share trips
- Reviews & ratings
- Follow other travelers
- Trip recommendations from friends

---

## 📝 Implementation Checklist

### Phase 1: Foundation ✅
- [x] Project setup (Expo, Convex, Clerk)
- [x] Authentication module
- [x] User management
- [x] Basic trip management
- [x] Planning interface
- [x] Booking system
- [x] Payment integration (VNPay)

### Phase 2: AI Chat Module ⚠️ IN PROGRESS
- [ ] AI infrastructure setup
- [ ] AI Chat UI components
- [ ] AI backend logic
- [ ] State management & integration
- [ ] Testing & polish

### Phase 3: Enhance Existing Features
- [ ] Real API integration (Amadeus, TripAdvisor)
- [ ] Improve search algorithm
- [ ] Drag & drop for planning
- [ ] Map integration
- [ ] Better booking flow

### Phase 4: Additional Features
- [ ] Analytics dashboard
- [ ] Notifications
- [ ] Offline mode
- [ ] Social features

---

## 🔧 Development Guidelines

### Code Organization
1. **Platform-specific code**: Use `.web.tsx` and `.mobile.tsx` suffixes
2. **Shared logic**: Put in base file (`.tsx`)
3. **Components**: Reusable components in `components/`
4. **Services**: External integrations in `services/`
5. **State**: Global state in `store/` using Zustand

### Naming Conventions
- **Files**: `kebab-case.tsx`
- **Components**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Types/Interfaces**: `PascalCase` with `I` prefix or descriptive name

### Best Practices
1. Always use TypeScript types
2. Handle loading and error states
3. Use Platform.OS for platform-specific code
4. Implement proper error boundaries
5. Optimize for performance (memo, useMemo, useCallback)
6. Follow accessibility guidelines
7. Write tests for critical paths

---

## 📚 References

- [PROJECT_ROADMAP_AND_GIT_STRATEGY.md](./PROJECT_ROADMAP_AND_GIT_STRATEGY.md) - Chi tiết modules và Git workflow
- [TESTING_PLAN.md](./TESTING_PLAN.md) - Kế hoạch testing
- [README.md](./README.md) - Tổng quan dự án

---

**Last Updated**: 2024  
**Version**: 1.0.0  
**Maintainer**: Development Team

