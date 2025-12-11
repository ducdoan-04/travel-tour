# Hướng dẫn Setup Convex Environment Variables

## ⚠️ QUAN TRỌNG: Sự khác biệt giữa .env và Convex Cloud

### File `.env.local` (Frontend - Expo)
- Dùng cho **frontend code** (React Native/Expo)
- Chỉ chứa các biến bắt đầu với `EXPO_PUBLIC_`
- Ví dụ: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, `EXPO_PUBLIC_CONVEX_URL`
- File này **KHÔNG** được dùng cho Convex backend

### Convex Environment Variables (Backend - Convex Cloud)
- Dùng cho **backend code** (Convex actions, mutations, queries)
- Chạy trên **Convex Cloud server**
- Ví dụ: `GEMINI_API_KEY`, `AMADEUS_API_KEY`, `VNPAY_TMN_CODE`
- Phải set trong **Convex Dashboard** (https://dashboard.convex.dev)

## Vấn đề

Khi chạy AI chat, bạn có thể thấy lỗi:
```
GEMINI_API_KEY is not set in environment variables. Using fallback mode.
```

Điều này xảy ra vì **Convex environment variables** chưa được cấu hình. Code chạy trong Convex actions (server-side) cần environment variables từ Convex dashboard, **KHÔNG PHẢI** từ file `.env.local`.

## Cách 1: Set qua Convex Dashboard (Khuyến nghị)

### Bước 1: Lấy Gemini API Key

1. Truy cập: https://aistudio.google.com/apikey
2. Đăng nhập với Google account
3. Click "Create API Key"
4. Copy API key (dạng: `AIza...`)

### Bước 2: Set trong Convex Dashboard

1. Truy cập: https://dashboard.convex.dev
2. Chọn project của bạn
3. Vào **Settings** → **Environment Variables**
4. Click **Add Variable**
5. Nhập:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: `your_api_key_here` (paste API key bạn đã copy)
6. Click **Save**
7. Đợi vài giây để Convex deploy lại

### Bước 3: Verify

1. Restart Convex dev server: `npm run dev:be`
2. Thử gửi message trong AI chat
3. Kiểm tra console - không còn warning về `GEMINI_API_KEY`

## Cách 2: Set qua Convex CLI (Nhanh nhất)

Sử dụng Convex CLI trực tiếp:

```bash
# Set environment variable
npx convex env set GEMINI_API_KEY your_api_key_here

# Verify
npx convex env ls
```

## Cách 3: Sử dụng Script Helper

Chạy script helper:

```bash
# Cách 1: Truyền API key trực tiếp
npm run set-gemini-key YOUR_API_KEY

# Cách 2: Script sẽ hỏi bạn nhập
npm run set-gemini-key
```

Hoặc:

```bash
node scripts/set-gemini-key.js YOUR_API_KEY
```

## Các Environment Variables khác cần set

Nếu bạn sử dụng các tính năng khác, cũng cần set:

- `AMADEUS_API_KEY` - Cho hotel/flight search
- `AMADEUS_API_SECRET` - Cho hotel/flight search
- `FOURSQUARE_API_KEY` - Cho attractions/restaurants search
- `OPENWEATHER_API_KEY` - Cho weather information
- `VNPAY_TMN_CODE` - Cho payment
- `VNPAY_HASH_SECRET` - Cho payment

## Lưu ý

- **Development vs Production**: Convex có environment variables riêng cho dev và production
- **Security**: Không commit API keys vào git
- **Restart**: Sau khi set environment variable, cần restart Convex dev server

## Troubleshooting

### Vẫn thấy warning sau khi set?

1. Kiểm tra tên variable có đúng không: `GEMINI_API_KEY` (chính xác, không có space)
2. Restart Convex dev server: `Ctrl+C` và chạy lại `npm run dev:be`
3. Kiểm tra trong Convex dashboard xem variable đã được save chưa
4. Đảm bảo bạn đang set trong đúng project (dev vs production)

### Làm sao biết đã set đúng?

Sau khi set và restart, bạn sẽ thấy trong console:
- ✅ Không còn warning `GEMINI_API_KEY is not set`
- ✅ AI response sẽ là response thực sự từ Gemini, không phải fallback message

