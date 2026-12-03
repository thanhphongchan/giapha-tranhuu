# Gia phả Dòng họ Trần Hữu — hướng dẫn triển khai riêng

Kho mã nguồn: https://github.com/thanhphongchan/giapha-tranhuu

Đây là bản phát triển riêng dựa trên dự án Gia Phả OS của HomieLab (giấy phép MIT). Giữ nguyên LICENSE và các ghi nhận bản quyền nguồn.

## 1. Mục tiêu
- Tên website: **Gia phả Dòng họ Trần Hữu**.
- Tên ngắn trên điện thoại: **Trần Hữu**.
- Quản lý thành viên, thế hệ, các chi, ngày giỗ, sự kiện, ảnh và phả ký.
- Chỉ đưa dữ liệu đã được người có thẩm quyền xác minh vào hệ thống.

## 2. Triển khai lên Vercel
1. Vào https://vercel.com/new và đăng nhập bằng GitHub.
2. Chọn **Import Git Repository**, chọn **thanhphongchan/giapha-tranhuu**.
3. Tạo kết nối Supabase theo hướng dẫn dự án gốc tại `docs/vi/cai-dat.md`; chọn vùng database phù hợp.
4. Đặt `SITE_NAME=Gia phả Dòng họ Trần Hữu` và `SHORT_NAME=Trần Hữu` trong **Settings → Environment Variables**. Thiết lập các biến Supabase theo hướng dẫn cài đặt; không đưa secret vào Git.
5. Deploy, mở URL mà Vercel cấp. Ở trang `/setup`, thực hiện **Cài database**.
6. Đăng ký tài khoản đầu tiên để nhận quyền Admin. Chưa chia sẻ link đăng ký trước khi hoàn tất bước này.
7. Cập nhật `APP_URL` nếu cần, Supabase Authentication → URL Configuration với domain thật. Redeploy khi thay đổi biến.

## 3. Các nội dung cần bổ sung
- Lời giới thiệu dòng họ (người đại diện duyệt).
- Thủy tổ, quê gốc, các thế hệ và chi nhánh (theo gia phả đã xác minh).
- Hình ảnh nhà thờ họ, từ đường và các di tích liên quan (có quyền sử dụng).
- Gia huấn, quy ước, các mốc lịch sử và ngày lễ truyền thống.
- Hồ sơ thành viên, ảnh và quan hệ gia đình; có thể nhập dữ liệu theo CSV, JSON hoặc GEDCOM.

Ứng dụng gốc có sẵn quản lý thành viên, sơ đồ cây, sự kiện, ngày giỗ và in phả ký. Các trang chuyên biệt về lịch sử, nhà thờ họ hoặc gia huấn cần phát triển giao diện riêng khi đã có nội dung.

## 4. Bảo mật và sao lưu
- Kho GitHub hiện ở chế độ **public**: không đưa thông tin cá nhân, hình ảnh riêng tư, file sao lưu hay khóa bí mật vào đây.
- Dùng Supabase riêng, phân quyền Admin / Editor / Member; chỉ duyệt tài khoản người thân được phép xem dữ liệu.
- Cân nhắc xin phép trước khi đưa ngày sinh, địa chỉ, ảnh, thông tin trẻ em lên website.
- Định kỳ xuất bản sao lưu JSON/CSV/GEDCOM; ảnh trong Supabase Storage cần sao lưu riêng.
- Trước mỗi đợt cập nhật, sao lưu dữ liệu rồi mới chạy migration.

## 5. Cập nhật mã nguồn
Xem `docs/vi/nang-cap.md` của dự án. Do đây là fork tùy biến, xem xét khác biệt trước khi đồng bộ upstream; không ghi đè các thay đổi riêng.

## 6. Chạy thử ở máy cá nhân
Yêu cầu Node.js và Bun. Tạo `.env.local` từ `.env.example`, điền cấu hình Supabase riêng rồi chạy:

```bash
bun install
bun run dev
```

Mở http://localhost:3000.
