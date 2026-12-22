# ADR-0001: Hai app độc lập, không workspace chung

- **Trạng thái:** Superseded bởi ADR-0002
- **Ngày:** 2026-12-08
- **Bối cảnh:** Repo có `backend/` (NestJS 11) và `frontend/` (Next.js 16, React 19). Không có `package.json` gốc, `pnpm-workspace.yaml` hay `shared/`; hai lockfile riêng.
- **Quyết định:** Giữ hai app độc lập, mỗi app cài/chạy/test riêng. Không thêm workspace root trừ khi có nhu cầu thật (build chung, package chia sẻ).
- **Hệ quả:**
  - Đơn giản khi cài đặt, không cần build shared package trước.
  - Dockerfile kiểu monorepo hiện tại **sai** (tham chiếu `pnpm-workspace.yaml`, `shared/`) — xem `ISSUES.md` I-01.
  - Hợp đồng FE/BE đi qua `backend/swagger.json`, không qua package chung.
  - Script harness phải `cd` vào từng app, không giả định cwd root có `node_modules`.
