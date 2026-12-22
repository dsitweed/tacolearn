# ADR-0002: pnpm workspace root

- **Trạng thái:** Accepted
- **Ngày:** 2026-12-09
- **Bối cảnh:** ADR-0001 giữ ba package độc lập vì chưa có nhu cầu workspace.
  Thực tế `packages/contracts` đã là package dùng chung, Dockerfile và workflow
  đã giả định `pnpm-workspace.yaml`/lockfile ở root, còn README mô tả lệnh root
  không tồn tại. Ba lockfile làm dependency graph lệch nhau giữa các package.
- **Quyết định:** Dùng một pnpm workspace ở root gồm `backend`, `frontend`,
  `packages/*`; một `pnpm-lock.yaml`; contracts tham chiếu bằng `workspace:*`.
  Harness và CI chạy `pnpm install --frozen-lockfile` từ root.
- **Hệ quả:**
  - Một dependency graph, cài đặt và cache nhất quán; root scripts cho
    dev/build/typecheck/lint/test/db.
  - `verify.sh` vẫn build contracts trước typecheck vì app resolve qua `dist/`.
  - Dockerfile phải copy đủ workspace manifests; `.dockerignore` giữ nguyên.
  - Không tạo lại lockfile trong package con; dependency thêm bằng
    `pnpm --filter ./<package> add`.
