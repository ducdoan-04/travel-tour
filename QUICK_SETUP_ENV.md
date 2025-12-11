# Quick Setup: Convex URL trong .env

## ⚡ Cách nhanh nhất

### Bước 1: Lấy Deployment URL

Từ Convex Dashboard: https://dashboard.convex.dev/d/coordinated-bandicoot-468

1. Vào **Settings** → tìm **"Deployment URL"**
2. Copy URL có dạng: `https://coordinated-bandicoot-468.convex.cloud`
3. **KHÔNG dùng** Dashboard URL: `https://dashboard.convex.dev/...`

### Bước 2: Tạo file .env

Tạo file `.env` trong root project với nội dung:

```env
EXPO_PUBLIC_CONVEX_URL=https://coordinated-bandicoot-468.convex.cloud
```

### Bước 3: Restart server

```bash
# Stop server (Ctrl+C)
# Restart
npm run dev:fe
```

## ✅ Kiểm tra

Mở Console (F12), bạn sẽ thấy:
- ✅ Không còn warning về `EXPO_PUBLIC_CONVEX_URL`
- ✅ Có thể tạo trip và thấy data

## 📝 File .env mẫu

```env
# Clerk Authentication
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here

# Convex Backend
EXPO_PUBLIC_CONVEX_URL=https://coordinated-bandicoot-468.convex.cloud
```

## 🔍 Tìm Deployment URL trong Dashboard

1. Truy cập: https://dashboard.convex.dev/d/coordinated-bandicoot-468
2. Click vào project name hoặc vào **Settings**
3. Tìm section **"Deployments"** hoặc **"Deployment URL"**
4. Copy URL có format: `https://[name].convex.cloud`

**Lưu ý:** Deployment URL khác với Dashboard URL!

- ❌ Dashboard URL: `https://dashboard.convex.dev/d/...`
- ✅ Deployment URL: `https://[name].convex.cloud`

