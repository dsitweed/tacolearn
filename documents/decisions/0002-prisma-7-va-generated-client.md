# ADR-0002: Prisma 7 + generated client/DTO trong repo

- **Trạng thái:** Accepted
- **Ngày:** 2026-12-08
- **Bối cảnh:** Prisma 7 dùng driver adapter (`@prisma/adapter-pg`); client sinh vào `backend/src/generated/prisma`, không phải `node_modules`. Cấu hình ở `backend/prisma.config.ts` thay cho `prisma` key trong `package.json`.
- **Quyết định:**
  - Commit generated client + frontend generated API/types (`frontend/src/generated`) để clone là chạy được test, không cần generate trước.
  - Schema là nguồn sự thật duy nhất cho dữ liệu; doc 5 chỉ là bản đồ.
  - FE sinh type/client từ `swagger.json` bằng Orval (`frontend/orval.config.ts`), không sửa tay.
- **Hệ quả:**
  - Đổi schema phải chạy `pnpm prisma generate` (backend) và regenerate `swagger.json` → `pnpm orval` (frontend).
  - Diff generated có thể lớn; review tập trung vào schema/migration.
  - Lint phải ignore `src/generated/**` (đã cấu hình); nếu không sẽ nhiễu 32 lỗi format.
  - Test backend cần env giả + adapter PG; xem `backend/test/setup-e2e.ts` và `tools/harness/init.sh`.
