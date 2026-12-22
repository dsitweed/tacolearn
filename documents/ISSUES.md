# Nợ kỹ thuật TacoLearn

> **Ảnh chụp:** 2026-12-08. Mỗi issue có bằng chứng chạy được; không ghi cảm tính.
> Severity: **S1** = chặn build/prod hoặc lỗ hổng bảo mật; **S2** = gate yếu, dễ gây regression; **S3** = vệ sinh, không chặn.

| ID | Severity | Trạng thái | Vấn đề | Việc tiếp theo |
|---|---|---|---|---|
| I-01 | S2 | OPEN | Docker artifacts không dựng được | H-12 |
| I-02 | S1 | OPEN | FE `tsc --noEmit` fail 18 lỗi | H-13 |
| I-03 | S2 | OPEN | FE lint fail 10 lỗi / 16 warning | H-13 |
| I-04 | S2 | OPEN | BE lint fail 20 lỗi | H-13 |
| I-05 | S1 | OPEN | Token xác thực/reset lộ ra response ở chế độ mặc định; email chưa gửi thật | H-16 |
| I-06 | S2 | OPEN | Không có CI chạy gate | H-14 |
| I-07 | S3 | OPEN | SRS/catch-up/dashboard là mock UI | H-15 |
| I-08 | S2 | OPEN | Thiếu hardening trước production | H-16 |
| I-09 | S3 | OPEN | Socket client không có server | H-17 |
| I-10 | S2 | FIXED 2026-12-08 | Tài liệu drift (Redis/Socket.IO/API/schema sai) | — |

---

## I-01 — Docker/compose không dựng được (S2)

Bằng chứng:

- Hai Dockerfile đã theo workspace root (ADR-0002) và `packages/contracts`, nhưng backend vẫn kết thúc bằng `start:dev`; frontend vẫn giả định `.next/standalone` trong khi `next.config` chưa bật `output: "standalone"`.
- `docker-compose.yml` mount `./backend/database/init.sql` — file không tồn tại.
- Compose map backend `3005:3000` nhưng backend mặc định `APP_PORT=3005` (trong container cũng 3005) → sai cổng.
- Service `redis` + volume `redis_data` không được code dùng (không có Redis client); service `frontend` không có trong compose.
- Backend Dockerfile kết thúc bằng `start:dev`, không build production.

Ảnh hưởng: `docker compose up` / build image thất bại; tài liệu deployment cũ mô tả sai.

Việc cần làm: viết lại Dockerfile theo từng app độc lập (install → generate → build → `node dist/main`; FE standalone), bỏ init.sql mount + redis, sửa port, thêm `tools/e2e/docker-compose.yml` nếu cần DB test. Xem H-12.

## I-02 — Frontend typecheck fail (S1)

`cd frontend && pnpm exec tsc --noEmit` → **18 lỗi**:

- `src/app/[locale]/dashboard/settings/page.tsx` — 9 lỗi: `<Input label=...>` / `<Button isLoading=...>` không thuộc prop type của component hiện tại.
- `src/components/ProgressFileUpload.tsx` — 8 lỗi: import `ExistingImageItem`, `ImageFormState`, `NewImageItem` từ `@/types` không tồn tại; kéo theo `any` ngầm.
- `src/features/landing/layouts/LandingHeader.tsx` — 1 lỗi: so sánh role với `'LANDLORD'` (di sản domain phòng trọ, không có trong `UserRole`).

Ảnh hưởng: production build/type gate không thể xanh; `ProgressFileUpload` là component mồ côi (không thấy dùng trong `src/app`).

Việc cần làm: xoá component mồ côi hoặc khôi phục type; sửa settings dùng đúng API component; bỏ nhánh `LANDLORD`; bật `tsc` trong gate.

## I-03 — Frontend lint fail (S2)

`pnpm lint` → **10 errors / 16 warnings**. Nhóm lỗi: `@typescript-eslint/no-unused-vars` (14), `react-hooks/rules-of-hooks` (3), `react-hooks/purity` (3), `react/no-unescaped-entities` (2), `react-hooks/exhaustive-deps` (2), `react-hooks/preserve-manual-memoization` (1), `react-hooks/immutability` (1).

Việc cần làm: sửa lỗi hook (rules-of-hooks/purity) trước — đây là bug thật, không chỉ style; sau đó dọn unused.

## I-04 — Backend lint fail (S2)

`pnpm lint:check` → **20 errors** sau khi ignore `src/generated/**` (trước: 52, 32 lỗi chỉ vì lint Prisma client):

- 11 `@typescript-eslint/no-unsafe-assignment`
- 5 `no-unused-vars`
- 1 `require-await`, 1 `only-throw-error`, 1 `no-unsafe-member-access`, 1 `simple-import-sort/exports`

File: `identify/auth/strategies/index.ts`, `infrastructure/uploads/uploads.service.ts`, `practice/{practice.controller,practice.service,questions/questions.controller,questions/questions.service}.ts`.

Việc cần làm: sửa unsafe assignment bằng type cụ thể (không `any`), xoá unused, sắp xếp export.

## I-05 — Token auth lộ + email chưa gửi thật (S1)

`backend/src/communication/email/email.service.ts:21`:

```ts
private getDevelopmentToken(email: string, token: string) {
  if (this.config.get('AUTH_EXPOSE_DEV_TOKENS')) {
    return Promise.resolve(undefined);
  }
  return Promise.resolve({ email, token });
}
```

Logic **ngược**: mặc định `AUTH_EXPOSE_DEV_TOKENS=false` → trả `{ email, token }` trong response của `POST /auth/verify-email/request`, `POST /auth/password/forgot`, và `POST /auth/register`. Đặt `true` → không trả token nhưng **cũng không gửi email** (hàm chỉ TODO).

Ảnh hưởng: token reset/verify lộ cho bất kỳ ai gọi endpoint; đồng thời production không có email thật → người dùng không thể verify/reset.

Việc cần làm: implement email sender thật; chỉ trả token khi `NODE_ENV !== 'production'` **và** flag bật; đảo lại điều kiện; thêm test cho cả hai nhánh.

## I-06 — CI không chạy gate (S2)

`.github/workflows/` chỉ có `intlayer-fill.yml` và `intlayer-test.yml` (i18n). Không workflow nào chạy backend/frontend test, lint, typecheck, `checks.sh`.

Việc cần làm: workflow tối thiểu: `tools/harness/checks.sh`, `pnpm lint/typecheck/test` hai app với Postgres service (hoặc `tools/harness/init.sh --ci`).

## I-07 — Dashboard/SRS/catch-up là mock (S3)

- `dashboard/page.tsx` render component tĩnh, không gọi API/hook dữ liệu.
- `srs-review/page.tsx` dùng state cục bộ + `setTimeout` giả lập audio, toast khi rate thẻ.
- `catch-up/page.tsx` dùng state cục bộ cho 4 stage.

Ảnh hưởng: demo trông đầy đủ nhưng không phản ánh dữ liệu; dễ hiểu nhầm là feature đã xong.

Việc cần làm: thêm endpoint SRS + daily plan, nối dữ liệu; hoặc đánh dấu rõ "demo" trên UI.

## I-08 — Thiếu hardening production (S2)

Có: argon2, JWT ngắn hạn, refresh session hash, cookie HttpOnly/SameSite=Lax, validation whitelist, Prisma parameterized, CORS allowlist.

Chưa có: Helmet/CSP, rate limiting, CSRF token tường minh, audit log, backup/rotation runbook, mã hoá at-rest ngoài DB provider. Chi tiết + checklist: `7.securityDesignDocument.md`.

## I-09 — Socket client không có server (S3)

`frontend/src/components/providers/socketProvider.tsx` gọi `io(NEXT_PUBLIC_SOCKET_URL)`; backend không có gateway/Socket.IO dependency. Kết nối sẽ fail và log lỗi, không có consumer thật.

Việc cần làm: xoá provider khỏi tree cho tới khi có notification realtime, hoặc thêm gateway cùng feature.

## I-10 — Tài liệu drift (FIXED 2026-12-08)

Đã sửa: doc 0/1-EN/4/5/6/7/8/9 viết lại theo code; thêm index + authority map, progress, issues, vision, glossary, ADR; đánh dấu `6a.tacolearn-api-spec-legacy.yaml` là deprecated.

Còn lại: xoá hẳn YAML khi không còn ai tham chiếu; giữ `swagger.json` là nguồn duy nhất.
