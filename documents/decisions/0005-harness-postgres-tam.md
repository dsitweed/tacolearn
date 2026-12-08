# ADR-0005: Harness chỉ dùng Postgres tạm, không remote

- **Trạng thái:** Accepted
- **Ngày:** 2026-12-08
- **Bối cảnh:** E2E/migration cần ghi vào DB; dữ liệu thật hoặc DB dev dùng chung sẽ bị xoá nhầm. Repo từng có cấu hình trỏ Supabase.
- **Quyết định:**
  - Mọi script test chỉ chấp nhận host loopback (`localhost`, `127.0.0.1`, `::1`) và tên DB bắt đầu bằng `tacolearn_e2e`; sai → exit 1.
  - `tools/e2e/docker-compose.yml` chạy Postgres 15 port `54339`, volume tạm.
  - `verify.sh backend` tạo DB riêng mỗi lần chạy (`tacolearn_e2e_<timestamp>_<pid>`), migrate + seed, rồi drop trong `trap`.
  - `init.sh` chỉ migrate/seed DB harness; `checks.sh` chặn `supabase.co` trong `tools/harness` và `tools/e2e`.
- **Hệ quả:**
  - Không thể chạy e2e trên DB production/dev dùng chung, kể cả cố ý — đúng thiết kế.
  - Cần Docker cho `init.sh --with-db` và e2e; CI phải có Postgres service tương đương.
  - Seed phải idempotent và nhanh; hiện seed 18 nhóm, ~vài giây.
