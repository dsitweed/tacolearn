# Tiến độ TacoLearn

> **Ảnh chụp:** 2026-12-08. Mọi số liệu đo bằng lệnh ghi kèm.
> Khi code đổi hành vi, cập nhật file này **cùng lúc** với test/feature list — không để trôi.

## 1. Tóm tắt

| Mảng | Trạng thái | Bằng chứng |
|---|---|---|
| Auth (email + Google) | **Chạy** | `identify/auth/auth.controller.ts`; cookie HttpOnly, global `JwtAuthGuard` |
| User profile | **Chạy** | `users.controller.ts`: `GET me`, `PATCH me`, `POST me/change-password`, `GET :id` (ADMIN) |
| Ngân hàng câu hỏi | **Chạy** | `questions.controller.ts`; seed 120 câu |
| Practice session | **Chạy** | `practice.controller.ts`; FE `dashboard/practice` gọi API thật |
| Exam | **Chạy** | `exams.controller.ts`; FE `exams/[id]` dùng `useExams`/`useSubmitExam` |
| Upload R2 | **Chạy** | `uploads.controller.ts`, `r2-storage.service.ts`; presigned URL |
| Dashboard | **UI tĩnh** | `dashboard/page.tsx` chỉ render component, không gọi API |
| SRS review | **UI mock** | `dashboard/srs-review/page.tsx`: state cục bộ, `setTimeout`, toast; chưa có API SRS |
| Catch-up | **UI mock** | `dashboard/catch-up/page.tsx`: state cục bộ; chưa có engine |
| Teacher/Admin UI | **Chưa có** | Không có route/controller teacher/admin ngoài `GET users/:id` |
| Daily plan / lesson UI | **Chưa có** | Schema + seed có; chưa có endpoint |
| Realtime | **Chưa có server** | FE `SocketProvider`; backend không có gateway |

## 2. Test và gate (đo 2026-12-08)

| Lệnh | Kết quả |
|---|---|
| `cd backend && npx jest` | **10 suites / 34 tests pass** (10.2s) |
| `cd frontend && npx jest` | **2 suites / 8 tests pass** (10.0s) |
| `cd backend && pnpm typecheck` | **pass** |
| `cd backend && pnpm lint:check` | **fail — 20 errors** (đã ignore `src/generated/**`; trước đó 52 vì lint cả Prisma client) |
| `cd frontend && pnpm exec tsc --noEmit` | **fail — 18 errors** (settings 9, ProgressFileUpload 8, LandingHeader 1) |
| `cd frontend && pnpm lint` | **fail — 10 errors / 16 warnings** |
| `tools/harness/checks.sh` | pass (5 invariant) |
| `tools/harness/doctor.sh` | pass |

Chi tiết lỗi: `ISSUES.md` I-02/I-03/I-04.

## 3. Luồng đã nối end-to-end

- **Đăng ký → đăng nhập → refresh → logout**: token trong cookie HttpOnly; session lưu hash trong `sessions`; logout xoá session + cookie. Verify/reset email **chưa hoàn chỉnh** (I-05).
- **Google OAuth**: redirect `/auth/google` → callback set cookie → `/dashboard`.
- **Practice**: tạo session → lấy câu hỏi → trả lời → complete → kết quả; service cập nhật `QuestionAttempt`, `SkillMastery`.
- **Exam**: list/detail/session/submit; có test service (`exams.service.spec.ts`).
- **Upload**: client xin presigned URL → PUT trực tiếp R2 → lưu key; bucket private/public tách biệt.

## 4. Bề mặt frontend (13 page)

Route thật lấy từ `find frontend/src/app -name page.tsx`:

```
/[locale]                               # landing
/[locale]/(auth)/login
/[locale]/(auth)/register
/[locale]/dashboard
/[locale]/dashboard/catch-up        # mock UI
/[locale]/dashboard/exams
/[locale]/dashboard/practice         # gọi API thật
/[locale]/dashboard/practice-result
/[locale]/dashboard/settings         # đang lỗi type (I-02)
/[locale]/dashboard/srs-review       # mock UI
/[locale]/exams
/[locale]/exams/[id]
/[locale]/exams/[id]/results
```

## 5. Dữ liệu và seed

- 24 model Prisma; chi tiết ở `5.dataTableDesignDocument.md`.
- Seed idempotent: `pnpm prisma:seed` (backend), 18 nhóm dữ liệu; 22 user, 120 câu hỏi, 5 exam, 20 lesson.
- Mật khẩu seed chung: `password` (argon2). Không dùng dữ liệu này ở production.
- Harness tạo Postgres tạm + migrate + seed: `tools/harness/init.sh --with-db`.

## 6. Harness hiện có

| Lệnh | Việc |
|---|---|
| `tools/harness/doctor.sh` | Kiểm tra toolchain, env, DB, state files |
| `tools/harness/init.sh [--with-db]` | Cài deps, generate Prisma, migrate + seed DB harness |
| `tools/harness/checks.sh` | 5 invariant source-level |
| `tools/harness/verify.sh checks\|unit\|typecheck\|lint\|backend\|full` | Gate theo phạm vi |
| `tools/harness/worktree.sh create\|remove\|list` | Worktree riêng, có guard đường dẫn |
| `tools/harness/db.mjs ensure\|create\|drop <url> [name]` | DB tạm cho một lần chạy |

## 7. Việc tiếp theo (ưu tiên)

1. **I-01** Sửa Docker/compose hỏng → `H-12`.
2. **I-02/I-03/I-04** Dọn type/lint debt để gate có tín hiệu → `H-13`.
3. **I-05** Thêm CI chạy đúng các gate → `H-14`.
4. **I-07** Nối SRS + dashboard với dữ liệu thật → `H-15`.
5. **I-06** Quyết định: xoá socket client hay thêm gateway khi có notification thật.

## 8. Nhật ký

| Ngày | Thay đổi | Bằng chứng |
|---|---|---|
| 2026-12-08 | Thêm index tài liệu + authority map, VISION, progress, ISSUES, glossary, ADR; viết lại doc as-built 0/1-EN/4/5/6/7/8/9; thêm invariant link tài liệu; ignore Prisma client khi lint | `checks.sh`, `doctor.sh`, jest 34+8 |
