# tacolearn — Agent guide

## Mục tiêu

Nền tảng học tiếng Nhật (JLPT): backend NestJS + Prisma/Postgres, frontend
Next.js App Router + TanStack Query. Agent làm việc trong repo này phải để lại
bằng chứng chạy được, không chỉ mô tả.

## Stack

- Node + pnpm workspace root: `pnpm-workspace.yaml` gồm `packages/contracts/`,
  `apps/backend/`, `apps/frontend/`; **một** `pnpm-lock.yaml` ở root. Cài
  dependency và chạy script từ root, filter package khi cần.
- Backend: NestJS 11, Prisma 7 (`prisma-client` generator → `src/generated/prisma`),
  PostgreSQL, Jest (unit + e2e).
- Contracts: `@tacolearn/contracts` — zod schema + type cho payload API, build ra
  `dist/`; backend dùng để validate và sinh OpenAPI, frontend dùng cho type/hook.
- Frontend: Next.js 16 (App Router, `[locale]`), React 19, Tailwind 4,
  shadcn/ui, Jest + Testing Library. Không còn orval/`src/generated/api`.
- Root scripts: `pnpm dev`, `pnpm build`, `pnpm typecheck`, `pnpm lint`,
  `pnpm test`, `pnpm db:*`, `pnpm openapi:generate`, `pnpm verify`.

## Bắt đầu

```bash
pnpm install                     # một lockfile ở root
tools/harness/doctor.sh          # preflight
tools/harness/init.sh --with-db  # install, Postgres, generate, migrate, seed, OpenAPI
tools/harness/verify.sh unit     # gate xanh mặc định
```

## Verify

- Source invariants: `tools/harness/verify.sh checks`
- Unit (backend typecheck + 2 bộ Jest): `tools/harness/verify.sh unit`
- Backend e2e (DB dùng-một-lần): `tools/harness/verify.sh backend`
- Frontend e2e (Playwright, DB dùng-một-lần): `tools/harness/verify.sh frontend`
- Full gate hiện xanh: `tools/harness/verify.sh full`
- Typecheck contracts + hai app: `tools/harness/verify.sh typecheck`
- Lint: `tools/harness/verify.sh lint`
- Task-scoped: chạy đúng file spec vừa sửa, không chạy full suite giữa lúc edit.

`typecheck`/`lint`/`backend`/`frontend` đều xanh và nằm trong `full`; không thêm
lỗi mới. Theo dõi trạng thái trong `harness/feature_list.json`.

## Invariant

- Không commit nếu người dùng chưa yêu cầu.
- Không sửa `apps/backend/src/generated/**`. Sửa Prisma schema rồi `prisma generate`.
- Payload API chỉ định nghĩa một lần trong `packages/contracts/src`; sửa ở đó,
  build contracts, rồi `pnpm openapi:generate` để cập nhật `apps/backend/swagger.json`
  (file tracked).
- Không chạy migrate/seed với `DATABASE_URL` trỏ Supabase trong
  `apps/backend/.env`. Harness luôn override sang `tacolearn_e2e*` local.
- Không dùng production DB cho test; không log PII/secret.
- Không gọi API trực tiếp trong component nếu đã có hook; dùng `apiClient`.
- Env đọc qua `ConfigService`/`validateEnv` ở code mới; `process.env` còn lại
  là nợ đã ghi trong feature list.
- Thêm/bớt dependency ở root bằng `pnpm --filter ./apps/backend add <pkg>`
  (hoặc `./apps/frontend`, `./packages/contracts`); không tạo lockfile trong
  package con.
- Destructive command phải hỏi trước.

## State và scope

- Task ledger: `harness/feature_list.json` (status, acceptance, evidence).
- Điểm resume sau compaction: `harness/HANDOFF.md`.
- Một task/lần; mỗi task có danh sách file. Worktree: `tools/harness/worktree.sh create <name>`.
- Sau compaction: đọc `HANDOFF.md` + `git status` + feature list, không dựa trí nhớ.

## Đọc sâu

- Hệ thống: `documents/4.systemArchitectureDocument.md`
- Yêu cầu nghiệp vụ: `documents/1.businessRequirementDocumentEn.md`
- API: `documents/6.api-enhancement-summary.md`, Swagger
  `apps/backend/swagger.json` (nguồn sự thật)
- Bảo mật: `documents/7.securityDesignDocument.md`
- Types: `documents/8.typeDesignDocument.md` (Prisma + OpenAPI); runtime contract:
  `packages/contracts/src`. OpenAPI tracked: `apps/backend/swagger.json`.
- Harness playbook: `harness/README.md`, `harness/07-tacolearn.md`
- Hướng dẫn code: `.github/instructions/*.instructions.md`

## Done

- Hành vi được yêu cầu chạy end-to-end; test liên quan xanh sau lần sửa cuối.
- Evidence = lệnh + kết quả (số suite/test, exit code), ghi vào task hoặc handoff.
- Không mở scope ngoài task; nợ phát hiện được ghi vào `harness/feature_list.json`.
