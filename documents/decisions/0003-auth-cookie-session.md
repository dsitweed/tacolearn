# ADR-0003: JWT trong cookie + session DB + global guard

- **Trạng thái:** Accepted
- **Ngày:** 2026-12-08
- **Bối cảnh:** Cần auth cho web (same-origin qua proxy) và Google OAuth; không muốn token lưu trong localStorage.
- **Quyết định:**
  - Access token JWT (mặc định 15 phút) và refresh token JWT (mặc định 7 ngày) nằm trong cookie `HttpOnly`, `SameSite=Lax`, `Secure` khi production.
  - Refresh token có `jti`; server lưu **hash** của `jti` trong bảng `sessions`. Refresh kiểm tra session còn tồn tại; logout xoá toàn bộ session của user.
  - `JwtAuthGuard` đăng ký global; route công khai đánh dấu `@Public()`. Phân quyền theo role bằng `@Roles()` + `RolesGuard`.
  - Local login dùng argon2 verify trên `Account` provider `credential`; đăng ký tạo user + profile + account trong transaction.
- **Hệ quả:**
  - CSRF là rủi ro cần tính (hiện dựa vào SameSite=Lax; chưa có CSRF token — `ISSUES.md` I-08).
  - Mobile/client ngoài browser cần cơ chế token khác nếu sau này có.
  - Đổi `JWT_SECRET`/`JWT_REFRESH_SECRET` làm mọi token cũ mất hiệu lực; chưa có rotation nhiều secret.
  - Email verify/reset dùng token opaque lưu hash trong `verifications`; xem I-05 về lỗi lộ token hiện tại.
