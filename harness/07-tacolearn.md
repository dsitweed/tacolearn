# 07 — Áp dụng vào tacolearn

Bản đo thực thi, không phải kế hoạch. Số liệu lấy từ các lần chạy
`tools/harness/verify.sh` ngày 08/12/2026 trên repo hiện tại.

## 1. Bối cảnh repo

- Ba package độc lập, mỗi package một `pnpm-lock.yaml`: `packages/contracts/`
  (zod + type dùng chung), `backend/` (NestJS 11), `frontend/` (Next.js 16 App
  Router, `[locale]`). Không có package.json/workspace ở root.
- DB: PostgreSQL; dev đang trỏ Supabase trong `backend/.env`; harness dùng
  `postgres:15-alpine` qua `tools/e2e/docker-compose.yml` (tmpfs, port 54339).
- Prisma 7 generator `prisma-client` xuất `backend/src/generated/prisma`
  (git-ignored). Client engine dùng WASM, cần
  `NODE_OPTIONS=--experimental-vm-modules` khi chạy dưới Jest.
- API contract: `@tacolearn/contracts` là nguồn duy nhất cho zod schema và type
  payload. Backend dùng schema để validate request + sinh OpenAPI; frontend
  import type trực tiếp. Không còn orval, `frontend/src/generated/api`, hay
  `nestjs-dto`.
- Auth: JWT + session cookie + Google OAuth; guard toàn cục `JwtAuthGuard`.
- CI: `.github/workflows/harness.yml` boot compose Postgres rồi chạy
  `init.sh --with-db` + `verify.sh full`; workflow intlayer giữ nguyên.

## 2. Chấm 5 subsystem

| Subsystem | Điểm | Hiện có | Gap chính |
|---|---:|---|---|
| Instructions | 3/5 | `AGENTS.md`, `documents/`, `.github/instructions`, feature list | Chưa có ADR/decision log; tài liệu dài, agent phải chọn lọc |
| Tools | 5/5 | pnpm, Prisma, Jest, Playwright, Swagger, shadcn, zod contracts, LSP | Chưa có hook pre-commit |
| Environment | 4/5 | Compose Postgres dùng-một-lần, seed idempotent, CI boot cùng compose | Dev tay vẫn có thể trỏ Supabase |
| State | 4/5 | `feature_list.json`, `HANDOFF.md`, `documents/3.implementationPlan.md` | Cập nhật state vẫn thủ công |
| Feedback | 5/5 | Typecheck/lint xanh, backend 10 suite/34 test + e2e auth/CRUD 3 test, frontend 2 suite/8 test, Playwright credential flow, OpenAPI regenerated, CI gate | Chưa chạy CI remote lần đầu |

## 3. Đã dựng trong đợt này

- `tools/harness/doctor.sh` — preflight fail-closed: tool, DB URL local, port,
  `.env`, dependencies (gồm contracts), Prisma client, contracts dist,
  Playwright browser, state files.
- `tools/harness/init.sh --with-db` — compose Postgres, cài contracts + 2 app,
  build contracts, `prisma generate`, migrate, seed, rồi
  `pnpm run openapi:generate`.
- `tools/harness/verify.sh` — `checks | unit | typecheck | lint | backend | frontend | full`;
  build contracts một lần trước mọi mode trừ `checks`.
- `backend/src/openapi.ts` + `pnpm run openapi:generate` — dựng Nest app, sinh
  `backend/swagger.json` từ chính schema contracts. `buildSwaggerConfig` tách
  khỏi `main.ts` để boot và CLI dùng chung config.
- `packages/contracts` — zod schema + type cho auth/user/exam/practice/upload.
  Backend validate bằng `ZodValidationPipe` và mô tả Swagger bằng cùng schema;
  frontend import type, không sinh client.
- `frontend/playwright.config.ts` + `frontend/e2e/login-dashboard.spec.ts` —
  Playwright boot backend + Next on ports 3100/3105, register/login qua API,
  chuyển cookie sang browser context, assert `/dashboard`. `verify.sh frontend`
  export cổng riêng và dùng cùng database dùng-một-lần với backend e2e.
- `tools/harness/checks.sh` — 6 invariant bằng `git grep`: env không commit,
  frontend không import Prisma, không `console.log` ngoài `main.ts`/`openapi.ts`,
  không import generated API client, không test `.only`, harness không chứa URL
  remote.
- `tools/harness/db.mjs` — tạo/drop DB `tacolearn_e2e*`; từ chối host không
  loopback hoặc tên DB lạ.
- `tools/harness/worktree.sh` — worktree + port gợi ý theo tên.
- `AGENTS.md`, `harness/feature_list.json`, `harness/HANDOFF.md`.
- `.github/workflows/harness.yml` — cùng một gate trên GitHub Actions; cài
  chromium kèm OS deps trước khi chạy `verify.sh full`.
- `verify.sh full` gồm `checks + typecheck + lint + unit + backend + frontend + build`.

Sửa lỗi harness phát hiện (đều là lỗi thật, không phải nới gate):

1. `backend/test/jest-e2e.json` thiếu alias `core/*`, `generated/*`, `app.*` và
   map `.js` → TS; e2e trước đó không resolve được `app.controller`.
2. `backend/package.json` `test:e2e` thiếu `--experimental-vm-modules`; Prisma 7
   client engine dùng dynamic import cho WASM và Jest CJS từ chối.
3. Backend lint: bỏ lỗi `any`/unused/`require-await`; enum Prisma thay string;
   `checkPermission` bỏ `await` vì đồng bộ.
4. Frontend lint/typecheck: sửa page settings/compass/upload, bỏ import chết.
5. Auth controller: cookie/redirect đọc `ConfigService`; `login`/`refresh`/`logout`
   trả 200 đúng hợp đồng thay vì 201 mặc định của Nest.
6. Contract drift: frontend từng khai báo lại type và backend tự đặt schema
   response; register DTO cũ còn field không có trong Prisma. Chuyển toàn bộ
   payload sang `packages/contracts`, bỏ generator DTO/orval, regenerate
   `backend/swagger.json`.

## 4. Trạng thái nợ

| Task | Nội dung | Trạng thái |
|---|---|---|
| H-05 | Typecheck | DONE — contracts + hai app exit 0 |
| H-06 | Lint | DONE — hai app exit 0 |
| H-07 | Backend e2e depth | DONE — 3 test: envelope, auth 401/login, PATCH persist DB |
| H-08 | Frontend e2e | DONE — Playwright register → login → dashboard trên DB dùng-một-lần |
| H-09 | CI gate | DONE — workflow harness; chờ lần chạy remote đầu tiên |
| H-10 | Env tập trung | DONE — chỉ `main.ts` còn `process.env` |
| H-11 | Nội dung JLPT thật | DONE — seed 16.442 từ vựng, 97 ngữ pháp, 334 bài, 330 đề, 10.386 câu |
| H-12 | Contract + OpenAPI một nguồn | DONE — `packages/contracts`; `swagger.json` regenerate; orval/nestjs-dto đã xóa |

## 5. Playbook cho task tiếp theo

1. `tools/harness/doctor.sh` → `init.sh --with-db`.
2. Chọn một task trong `feature_list.json`; không còn task harness nào mở.
3. Sửa payload API? Sửa `packages/contracts/src` trước, build contracts, rồi
   `cd backend && pnpm run openapi:generate`.
4. Viết/sửa test cùng lúc; chạy spec vừa chạm (`pnpm exec jest <file>`).
5. Khi xong: `tools/harness/verify.sh full` — mọi mode đều thuộc gate.
6. Ghi evidence thật vào task + `HANDOFF.md`.
