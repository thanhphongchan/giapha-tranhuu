# Đăng nhập Google và Facebook — Gia phả Dòng họ Trần Hữu

## Trạng thái
Mã nguồn Gia Phả OS đã có giao diện và logic `supabase.auth.signInWithOAuth({ provider: 'google' | 'facebook' })`, callback `/auth/callback` và cơ chế duyệt thành viên mới. Không phải viết lại.

**Không bật hiển thị SSO khi provider chưa có Client ID/Secret hợp lệ**. Cấu hình Railway đang giữ `NEXT_PUBLIC_DISABLE_SSO=true`.

## Đường dẫn chính xác
- Website: https://gia-pha-web-production.up.railway.app
- Đăng nhập: https://gia-pha-web-production.up.railway.app/login
- Supabase Auth Providers: https://supabase.com/dashboard/project/yzvbvqgtwvmetrrhvrjv/auth/providers
- Supabase Auth URL Configuration: https://supabase.com/dashboard/project/yzvbvqgtwvmetrrhvrjv/auth/url-configuration
- Supabase OAuth callback (dùng cho cả Google và Facebook): `https://yzvbvqgtwvmetrrhvrjv.supabase.co/auth/v1/callback`

## Bước 1 — URL Configuration trên Supabase
- Site URL = `https://gia-pha-web-production.up.railway.app`
- Redirect URLs: thêm `https://gia-pha-web-production.up.railway.app/**`
- Lưu cấu hình. Đây là phần cấu hình trên Supabase, không phải biến Railway.

## Bước 2 — Google Cloud
1. Đăng nhập https://console.cloud.google.com/ và tạo/chọn dự án.
2. Vào Google Auth Platform, cấu hình branding/audience phù hợp, tạo OAuth Client ID kiểu **Web application**.
3. Authorized JavaScript origins: `https://gia-pha-web-production.up.railway.app`.
4. Authorized redirect URIs: `https://yzvbvqgtwvmetrrhvrjv.supabase.co/auth/v1/callback`.
5. Trong Supabase Auth → Providers → Google: bật Google và điền Client ID + Client Secret, lưu lại.
6. Nếu ứng dụng Google ở chế độ Testing, thêm tài khoản thử nghiệm; chuyển sang chế độ Production theo chính sách Google khi triển khai rộng.

## Bước 3 — Meta Developers
1. Đăng nhập https://developers.facebook.com/apps/ và tạo ứng dụng phù hợp với Facebook Login.
2. Bật Facebook Login, đặt Valid OAuth Redirect URIs: `https://yzvbvqgtwvmetrrhvrjv.supabase.co/auth/v1/callback`.
3. Cấp quyền `email` và `public_profile` theo hướng dẫn Meta; Facebook Login cần email.
4. Trong Supabase Auth → Providers → Facebook: bật Facebook và điền App ID + App Secret, lưu.
5. Ở chế độ Development, chỉ người có vai trò/tester được đăng nhập; đưa ứng dụng lên Live theo quy định Meta khi mời thành viên dòng họ.

## Bước 4 — Kích hoạt giao diện SSO
Sau khi xác nhận **cả hai providers đã bật và hoạt động**, trong Railway → service `gia-pha-web` → Variables:
- `NEXT_PUBLIC_DISABLE_SSO=false`
- Deploy lại để Next.js đưa cấu hình mới vào JavaScript trình duyệt.

## Kiểm thử
1. Mở `/login`, xác minh có cả hai nút Google/Facebook.
2. Thử đăng nhập từng dịch vụ, xác nhận callback quay về domain Railway.
3. Kiểm tra người dùng mới được tạo và phải chờ Admin duyệt (ngoại trừ tài khoản đầu tiên theo logic gốc).
4. Kiểm tra người chưa được duyệt không xem được cây gia phả và kho ảnh riêng tư.

## Nguyên tắc bảo mật
- Không commit Client Secret, App Secret, access token hoặc database secret vào GitHub.
- Nhập các secrets vào chính các màn hình cấu hình provider của Supabase.
- Không gửi secrets qua chat.
- Hạn chế đăng ký công khai nếu chưa tạo Admin đầu tiên; xác minh flow đăng nhập trước khi mời họ hàng.

## Nguồn hướng dẫn
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook
- https://supabase.com/docs/guides/auth/redirect-urls
