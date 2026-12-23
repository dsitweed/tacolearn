# Handoff — tacolearn

Cập nhật: 2026-12-22. Đọc file này + `git status` + `harness/feature_list.json`
sau compaction; không dựa vào trí nhớ hội thoại.

## Cập nhật 2026-12-22 (scrape refresh + local seed)

- Re-scrape myjlpt-study ngày 22/12: `VOCAB 5 textbooks, 14465 entries`,
  `VOCAB-TEST2 105 lessons / 11827 questions`, `EXAMS 66`, `GRAMMAR 3 books`,
  `DOKKAI 231`, `LISTENING 33`; normalize gộp 105 file quiz vào
  `vocabulary-books/<book>/lesson-*-quiz.json`, xóa thư mục tạm `vocab-test2`.
- Seed local vào Postgres container `tacolearn_postgres` (port 5432, DB
  `tacolearn`): migrations `20260920020728_init` + `20261208122822_add_content_books`
  + `20261208193000_add_user_profile_fields`, rồi `prisma:seed` exit 0.
  `users=0` (không seed tài khoản demo).
- Sửa `apps/backend/package.json` `prisma:seed` từ `ts-node` sang `tsx` (ts-node
  không resolve alias `generated/prisma/client`).
- Sửa `docker-compose.yml`: bỏ bind mount `backend/database/init.sql` không tồn
  tại (Docker tự tạo thư mục rỗng làm container crash); schema chỉ do Prisma
  migration quản lý.
- Chuyển workspace sang `apps/backend`, `apps/frontend`; AGENTS/harness paths đã
  cập nhật.
- Cập nhật `documents/VISION.md` lên v0.1.2: luyện đề thật + học liệu (từ vựng,
  kanji, ngữ pháp, đọc, flashcard, sách, quiz/quest) miễn phí 100%, không
  paywall/giới hạn nội dung.

## Đã xong trong đợt này

Chuyển repo sang một pnpm workspace root (ADR-0002), giữ harness xanh:

- Root `package.json` + `pnpm-workspace.yaml` + một `pnpm-lock.yaml`; contracts là
  `workspace:*`. Root scripts dev/build/typecheck/lint/test/db/openapi/verify.
- Harness/CI/worktree/Dockerfiles dùng `pnpm install --frozen-lockfile` từ root;
  `checks.sh` chặn lockfile con và `file:` contracts.
- Giữ version trực tiếp theo lock cũ khi gộp; chỉ 6 gói lệch patch/minor
  (zod, jest, @types/react, @types/react-dom, @eslint/eslintrc).
- Thêm tường minh `class-validator` + `class-transformer` cho backend: Nest
  `ValidationPipe` cần chúng ở runtime nhưng lock cũ chỉ có nhờ node_modules
  cũ; cài sạch làm e2e backend chết với `The "class-validator" package is missing`.
- Dọn lint phát sinh từ code content mới và chuyển reset state trong effect sang
  render-time adjustment ở Header/exams page.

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
- Nội dung thật thay demo seed: `apps/backend/scripts/scrape-myjlpt-study.mjs` +
  `normalize-myjlpt-study.mjs` (688 JSON, 27 MB) và `scrape-jlptpracticetest.mjs`
  (N2–N5); importer `apps/backend/prisma/seeds/import-*.ts`; seed chỉ import content, không
  tạo user/class demo.
- `UserProfile` thêm `occupation`, `workplace`, `idCard*`, `portraitPhoto`
  (migration `20261208193000_add_user_profile_fields`) để khớp register DTO.
- E2E backend/frontend tự register user unique qua API trước khi login; không
  còn phụ thuộc `student1@example.com`.

## Bằng chứng xanh (lần chạy cuối)

```
tools/harness/verify.sh checks   -> 8/8 ok
tools/harness/verify.sh typecheck-> contracts build + backend + frontend exit 0
tools/harness/verify.sh lint     -> backend + frontend exit 0
tools/harness/verify.sh unit     -> backend 10 suites/34 tests; frontend 4 suites/13 tests
tools/harness/verify.sh backend  -> 1 suite/5 tests trên DB dùng-một-lần
tools/harness/verify.sh frontend -> 3 passed (52.9s), cổng 3100/3105, DB dùng-một-lần
                                    (gồm 2 spec hiện có + 1 spec kiểm tra UI vòng cuối, đã xoá spec tạm)
tools/harness/verify.sh full     -> exit 0 (161.7s; checks + typecheck + lint + unit + backend + frontend + build)
frontend build (pnpm --filter ./frontend run build) -> exit 0; build script pins NODE_ENV=production so an inherited
                                    NODE_ENV=development cannot break React prerender
pnpm openapi:generate            -> swagger.json sinh từ contracts, exit 0
```

Nội dung seed hiện tại (22/12/2026): DB totals vocabulary=16442,
grammarPoints=97, exams=413, lessons=344, questions=28612, users=0.

- myjlpt-study N1: 330 đề / 3.402 câu (33 文字・語彙 + 33 文法 + 231 読解 + 33 聴解).
- myjlpt-study sách: 5 sách từ vựng/kanji (169 bài / 14.465 từ + 105 quiz /
  11.827 câu); 7 sách moji-goi (115 bài / 6.159 câu + 1.977 thẻ); 3 sách ngữ
  pháp (31 bài / 97 mẫu / 995 câu); 1 sách đọc hiểu (29 bài / 325 câu).
- jlptpracticetest: 83 đề N2–N5 / 5.904 câu (N2 29, N3 28, N4 13, N5 13).
- Local DB: `docker compose up -d database` (container `tacolearn_postgres`,
  `127.0.0.1:5432`, DB `tacolearn`, user/password `tacolearn`/`tacolearn123`);
  `apps/backend/.env` vẫn trỏ Supabase và không bị sửa — luôn override
  `DATABASE_URL`/`DIRECT_URL` khi migrate/seed local.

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
- `apps/backend/.env` trỏ Supabase. Harness luôn export `DATABASE_URL`/`DIRECT_URL`
  local trước migrate/seed/test; không chạy tay `prisma migrate` khi chưa override.
- E2E boot `AppModule`, nên `ConfigService` validate đủ key: `verify.sh` export
  secret giả cho JWT/Google/R2, không đọc `.env`.
- Prisma 7 client engine dùng dynamic import WASM → Jest cần
  `NODE_OPTIONS=--experimental-vm-modules` (đã nằm trong script `test:e2e`).
- Workspace root một lockfile: chạy `pnpm install` ở root, thao tác package
  bằng `pnpm --filter ./apps/backend ...` (tương tự `apps/frontend`,
  `packages/contracts`).
  Hai app resolve contracts qua `dist/`, nên phải build contracts sau mỗi lần
  sửa; `verify.sh` làm việc này tự động.
- `openapi:generate` không dùng `tsx`: esbuild không phát `emitDecoratorMetadata`,
  `ConfigService` inject ra `undefined`; `ts-node` không resolve `.js` của Prisma
  client. Script build Nest rồi chạy `dist/src/openapi.js`.
- Playwright mặc định cổng 3100/3105 và không bao giờ reuse server có sẵn, nên
  không thể vô tình chạy vào server dev 3000/3005 đang trỏ Supabase.
- `pnpm run dev` bọc `intlayer watch`; Playwright webServer dùng thẳng
  `pnpm exec next dev --turbopack` để tiến trình con không mồ côi khi teardown.
