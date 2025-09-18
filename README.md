# Travel Tour App

Ứng dụng quản lý và khám phá tour du lịch, xây dựng với [Expo](https://expo.dev) và React Native.

## Công nghệ sử dụng

- Expo
- React Native
- TypeScript
- Convex (backend)
- ESLint, Esbuild

## Cấu trúc thư mục

- `app/` : Chứa các màn hình, layout, router
- `components/` : Các component dùng lại
- `constants/` : Biến cấu hình, theme
- `convex/` : Backend Convex, API, data model
- `hooks/` : Custom hooks
- `assets/` : Hình ảnh, icon
- `scripts/` : Script tiện ích

## Hướng dẫn cài đặt & chạy dự án

### 1. Cài đặt môi trường

- Cài đặt [Node.js](https://nodejs.org/)
- Cài đặt Expo CLI:

  ```bash
  npm install -g expo-cli
  ```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Khởi động ứng dụng

```bash
npm start
```

```bash
npm run dev:be
```

- Chọn chạy trên thiết bị thật (quét QR bằng Expo Go), giả lập Android/iOS hoặc trên web.

### 4. Reset dự án về trạng thái ban đầu

```bash
npm run reset-project
```

### 5. Cấu hình Convex backend

- Tham khảo file `convex/README.md` (nếu có) hoặc [Convex docs](https://docs.convex.dev/)
- Đảm bảo đã cấu hình endpoint và đăng nhập Convex CLI nếu sử dụng backend.

### 6. Lưu ý khi phát triển

- Sử dụng ESLint để kiểm tra code:

  ```bash
  npm run lint
  ```

- Hỗ trợ hot reload khi chỉnh sửa code.
- Đảm bảo các package đã cài đặt đầy đủ.

### 7. Đăng ký và cấu hình biến môi trường cho Clerk & Convex

- Tạo file `.env` ở thư mục gốc dự án.
- Đăng ký tài khoản tại [Clerk](https://clerk.com/) và [Convex](https://convex.dev/).
- Lấy các thông tin sau và thêm vào file `.env`:

```env
# Clerk
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Convex
CONVEX_URL=your_convex_deployment_url
CONVEX_ADMIN_KEY=your_convex_admin_key
```

- Đảm bảo không commit file `.env` lên git (đã có trong `.gitignore`).
- Tham khảo tài liệu của Clerk và Convex để lấy key và cấu hình chi tiết.

## Tham khảo thêm

- [Expo documentation](https://docs.expo.dev/)
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/)

## Tham gia cộng đồng

- [Expo on GitHub](https://github.com/expo/expo)
- [Discord community](https://chat.expo.dev)

## License

MIT
