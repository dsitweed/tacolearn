# Handoff — tacolearn

Cập nhật: 2026-12-08. Đọc file này + `git status` + `harness/feature_list.json`
sau compaction; không dựa vào trí nhớ hội thoại.

## Đã xong trong đợt này

Dựng harness vận hành cho repo ba package, học mẫu từ taco-beauty:

- `tools/e2e/docker-compose.yml` — Postgres 15 tmpfs, port 54339, DB
  `tacolearn_e2e`, user/password `tacolearn`/`tacolearn123`.
- `tools/harness/doctor.sh`, `init.sh`, `verify.sh`, `checks.sh`, `db.mjs`,
  `worktree.sh`, `README.md`.
- `AGENTS.md`; `harness/README.md`, `harness/07-tacolearn.md`,
  `harness/feature_list.json`; tài liệu lý thuyết 00–13 copy từ taco-beauty.
- Script mới trong hai app: `typecheck`, `lint:check`; backend thêm
  `openapi:generate`.
- `packages/contracts` là nguồn duy nhất cho zod schema + type payload. Backend
  validate và sinh Swagger từ đó; frontend import type trực tiếp. Đã xóa orval,
  `frontend/src/generated/api`, generator `nestjs-dto` và 4 dependency DTO.
- `backend/src/openapi.ts` + `buildSwaggerConfig` sinh lại `backend/swagger.json`
  (tracked); `init.sh` chạy bước này sau seed.
- `frontend/playwright.config.ts` + `frontend/e2e/login-dashboard.spec.ts` —
  Playwright register → login → dashboard, chạy trên DB dùng-một-lần.
- `.github/workflows/harness.yml` — boot compose Postgres, cài chromium kèm OS
  deps, `init.sh --with-db`, `verify.sh full`.
- Sửa lỗi harness phát hiện: alias + Prisma WASM cho Jest e2e; 20 lỗi lint
  backend; typecheck/lint frontend; auth đọc `ConfigService`,
  `login`/`refresh`/`logout` trả 200; contract drift register DTO ↔ Prisma.
- Nội dung thật thay demo seed: `scripts/scrape-myjlpt-study.mjs` +
  `normalize-myjlpt-study.mjs` (688 JSON, 27 MB) và `scrape-jlptpracticetest.mjs`
  (N2/N3); importer `prisma/seeds/import-*.ts`; seed chỉ import content, không
  tạo user/class demo.
- `UserProfile` thêm `occupation`, `workplace`, `idCard*`, `portraitPhoto`
  (migration `20261208193000_add_user_profile_fields`) để khớp register DTO.
- E2E backend/frontend tự register user unique qua API trước khi login; không
  còn phụ thuộc `student1@example.com`.

## Bằng chứng xanh (lần chạy cuối)

```
tools/harness/verify.sh checks   -> 6/6 ok
tools/harness/verify.sh typecheck-> contracts build + backend + frontend exit 0
tools/harness/verify.sh lint     -> backend + frontend exit 0
tools/harness/verify.sh unit     -> backend 10 suites/34 tests; frontend 2 suites/8 tests
tools/harness/verify.sh backend  -> 1 suite/3 tests trên DB dùng-một-lần
tools/harness/verify.sh frontend -> 1 passed (22.9s), cổng 3100/3105, DB dùng-một-lần
tools/harness/verify.sh full     -> exit 0 (161.7s; checks + typecheck + lint + unit + backend + frontend + build)
backend pnpm run openapi:generate-> swagger.json sinh từ contracts, exit 0
```

Nội dung seed hiện tại (08/12/2026): DB totals vocabulary=16442,
grammarPoints=97, exams=330, lessons=334, questions=10386 (27.589 dòng MyJLPT
+ 57 đề N2/N3, 4.170 câu).

## Còn mở

- H-09 workflow mới được chạy cục bộ; lần chạy GitHub Actions đầu tiên chưa quan sát.
- Media (audio/PDF) không được tải; listening lưu transcript, đúng thiết kế hiện
  tại. Nếu cần audio thật, mở task riêng.

## Việc tiếp theo

1. Chạy workflow remote, ghi kết quả thật vào evidence.
2. Hook pre-commit (H-06 gap) vẫn chưa có; task mới phải thêm vào
   `feature_list.json` trước khi làm.

## Bẫy đã gặp

- Port 54329 đã bị container `taco-e2e-postgres` của taco-beauty chiếm; tacolearn
  dùng **54339**. Đổi bằng `HARNESS_DB_PORT` (compose project name đổi theo port).
- `backend/.env` trỏ Supabase. Harness luôn export `DATABASE_URL`/`DIRECT_URL`
  local trước migrate/seed/test; không chạy tay `prisma migrate` khi chưa override.
- E2E boot `AppModule`, nên `ConfigService` validate đủ key: `verify.sh` export
  secret giả cho JWT/Google/R2, không đọc `.env`.
- Prisma 7 client engine dùng dynamic import WASM → Jest cần
  `NODE_OPTIONS=--experimental-vm-modules` (đã nằm trong script `test:e2e`).
- Không có workspace root; mọi lệnh pnpm chạy trong `packages/contracts/`,
  `backend/` hoặc `frontend/`. Hai app resolve contracts qua `dist/`, nên phải
  build contracts sau mỗi lần sửa; `verify.sh` làm việc này tự động.
- `openapi:generate` không dùng `tsx`: esbuild không phát `emitDecoratorMetadata`,
  `ConfigService` inject ra `undefined`; `ts-node` không resolve `.js` của Prisma
  client. Script build Nest rồi chạy `dist/src/openapi.js`.
- Playwright mặc định cổng 3100/3105 và không bao giờ reuse server có sẵn, nên
  không thể vô tình chạy vào server dev 3000/3005 đang trỏ Supabase.
- `pnpm run dev` bọc `intlayer watch`; Playwright webServer dùng thẳng
  `pnpm exec next dev --turbopack` để tiến trình con không mồ côi khi teardown.
