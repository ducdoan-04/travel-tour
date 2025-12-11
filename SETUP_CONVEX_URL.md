# Hướng dẫn Setup Convex URL trong .env

## ⚠️ QUAN TRỌNG: Phân biệt Dashboard URL vs Deployment URL

### Dashboard URL (SAI)
```
https://dashboard.convex.dev/d/coordinated-bandicoot-468
```
- Đây là URL để **xem dashboard**, không phải để kết nối
- Dùng để quản lý project, xem data, settings

### Deployment URL (ĐÚNG)
```
https://coordinated-bandicoot-468.convex.cloud
```
- Đây là URL để **kết nối với Convex backend**
- Format: `https://[deployment-name].convex.cloud`
- Cần set vào file `.env` với tên: `EXPO_PUBLIC_CONVEX_URL`

## Cách lấy Deployment URL

### Cách 1: Từ Convex Dashboard

1. Truy cập: https://dashboard.convex.dev/d/coordinated-bandicoot-468
2. Vào **Settings** (hoặc click vào project name)
3. Tìm section **"Deployment URL"** hoặc **"Deployments"**
4. Copy URL có format: `https://[name].convex.cloud`
5. Ví dụ: `https://coordinated-bandicoot-468.convex.cloud`

### Cách 2: Từ Terminal khi chạy `npx convex dev`

Khi chạy:
```bash
npx convex dev
```

Bạn sẽ thấy output:
```
✓ Convex functions ready!
✓ Dashboard: https://dashboard.convex.dev/d/coordinated-bandicoot-468
✓ Deployment URL: https://coordinated-bandicoot-468.convex.cloud
```

Copy **Deployment URL** (không phải Dashboard URL)

### Cách 3: Từ Convex CLI

```bash
# Xem deployment URL
npx convex deployments list

# Hoặc
npx convex env ls
```

## Setup file .env

### Bước 1: Tạo file `.env` trong root project

```bash
# Copy từ env.example
cp env.example .env
```

### Bước 2: Thêm Convex URL vào .env

Mở file `.env` và thêm:

```env
# Convex Backend
EXPO_PUBLIC_CONVEX_URL=https://coordinated-bandicoot-468.convex.cloud
```

**Lưu ý:**
- Tên biến phải là: `EXPO_PUBLIC_CONVEX_URL` (có `EXPO_PUBLIC_` prefix)
- Không có dấu cách, không có quotes
- URL phải bắt đầu với `https://` và kết thúc với `.convex.cloud`

### Bước 3: Restart dev server

```bash
# Stop server hiện tại (Ctrl+C)
# Restart lại
npm run dev:fe
```

## Kiểm tra đã setup đúng chưa

### Cách 1: Check Console

Mở browser console (F12), bạn sẽ thấy:
- ✅ Không có warning: `⚠️ EXPO_PUBLIC_CONVEX_URL is not set`
- ✅ Convex client được tạo thành công

### Cách 2: Check trong Code

Thêm vào `app/_layout.tsx` để debug:
```typescript
console.log('Convex URL:', process.env.EXPO_PUBLIC_CONVEX_URL);
```

### Cách 3: Test tạo Trip

1. Tạo một trip mới
2. Mở Console (F12)
3. Bạn sẽ thấy:
   ```
   ✅ Trip created successfully!
   📝 Trip ID: ...
   💡 Data được lưu vào Convex Database...
   ```

## Troubleshooting

### Vấn đề 1: "EXPO_PUBLIC_CONVEX_URL is not set"

**Nguyên nhân:**
- File `.env` chưa được tạo
- Tên biến sai (thiếu `EXPO_PUBLIC_` prefix)
- Chưa restart server sau khi thêm .env

**Giải pháp:**
1. Kiểm tra file `.env` có tồn tại không
2. Kiểm tra tên biến có đúng `EXPO_PUBLIC_CONVEX_URL` không
3. Restart dev server

### Vấn đề 2: "Failed to create Convex client"

**Nguyên nhân:**
- URL sai format
- URL không đúng (dùng Dashboard URL thay vì Deployment URL)

**Giải pháp:**
1. Kiểm tra URL có format: `https://[name].convex.cloud`
2. Đảm bảo không dùng Dashboard URL
3. Copy lại Deployment URL từ Convex Dashboard

### Vấn đề 3: Data không sync

**Nguyên nhân:**
- Convex backend chưa chạy
- URL sai

**Giải pháp:**
1. Chạy Convex backend: `npm run dev:be`
2. Kiểm tra URL trong `.env`
3. Restart cả frontend và backend

## Checklist

- [ ] Đã lấy Deployment URL từ Convex Dashboard
- [ ] Đã tạo file `.env` trong root project
- [ ] Đã thêm `EXPO_PUBLIC_CONVEX_URL=https://[name].convex.cloud`
- [ ] Đã restart dev server
- [ ] Không còn warning trong console
- [ ] Có thể tạo trip và thấy data

## Ví dụ file .env hoàn chỉnh

```env
# Clerk Authentication
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here

# Convex Backend
EXPO_PUBLIC_CONVEX_URL=https://coordinated-bandicoot-468.convex.cloud
```

## Lưu ý

- File `.env` không được commit vào git (đã có trong .gitignore)
- Mỗi developer cần tạo file `.env` riêng
- Deployment URL khác nhau giữa dev và production

