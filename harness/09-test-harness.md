# 09 — Test harness

## 1. Mục tiêu

Test harness biến “test chạy được trên máy tôi” thành “ai clone repo cũng chạy được, cùng kết quả, có bằng chứng”.

## 2. Bảy lớp

```text
1. Environment
2. Fixtures / seed
3. Auth / session
4. Driver
5. Assertions
6. Orchestration
7. Reporting
```

Thiếu lớp nào, test sẽ flake hoặc tạo false confidence.

## 3. Environment

Taco-beauty:

- Postgres 17 alpine, tmpfs, `:54329`.
- `DATABASE_URL` + `DIRECT_URL` local.
- `APP_TIMEZONE=Asia/Ho_Chi_Minh`.
- Local JWKS cho Supabase token.
- Tắt Brevo để không gửi mail thật.
- `NODE_ENV=test`, `E2E_DISABLE_THROTTLE=1`.

Nguyên tắc: test không phụ thuộc remote nếu không cần.

## 4. Fixtures

Nên có builder:

```ts
createSalon({ status: 'PUBLISHED' })
createStylist({ salonId, menus: [menuId] })
createMenu({ salonId, durationMinutes: 60 })
createShift({ stylistId, start, end })
createCustomer()
```

Yêu cầu:

- Unique suffix (email/phone/slug).
- Cleanup.
- Không hardcode seed id.
- Có factory cho trạng thái quan trọng (UNCLAIMED/DRAFT/SUSPENDED).

Hiện taco-beauty còn dùng seed + query trực tiếp; đây là gap P1.

## 5. Auth/session

### Backend

- Mint RS256 token bằng local JWKS.
- `loginWithSupabase` đổi thành cookie.
- `E2E_SKIP_SUPABASE_ADMIN` cho phép bỏ Admin API.
- Token có `sub`, `email`, `app_metadata.provider`.

### Frontend

- `signInAs(page, role)`:
  1. Supabase password grant.
  2. `POST /api/v1/auth/supabase`.
  3. Cookie jar của `page.request` dùng cho `page.goto`.
- Thiếu env → skip, không giả session.

Gap: chưa có storageState; login lặp mỗi test. Nên thêm `auth.setup.ts`.

## 6. Driver

- Backend: Supertest + Nest app factory.
- Frontend: Playwright page/request.
- DB assertion: Prisma.
- Không gọi UI để assert DB; không query DB để assert UI nếu e2e đã có.

## 7. Assertions

- Envelope: `{ statusCode, message, data, error }`.
- Contract: parse bằng zod.
- DB invariant: ledger, status history, unique, favoriteCount.
- UI invariant: 1 `h1`, không dead link, không console error, không tràn ngang, tap target, axe.
- Không assert implementation detail (class CSS, internal field) trừ khi là contract.

## 8. Isolation

- Read test: song song được.
- Write test: unique data hoặc serialize.
- DB reset: destructive, cần consent; không tự chạy remote.
- Cleanup: `finally`.
- Không phụ thuộc thứ tự test.

## 9. Flake

Nguyên nhân thường gặp:

- Sleep cố định.
- Network chậm.
- Clock/timezone.
- Shared DB.
- Animation.
- Auth token hết hạn.
- Selector dễ đổi.

Cách sửa:

- Wait theo điều kiện (`waitForSelector`, `expect`).
- Freeze clock.
- Unique data.
- Serial write.
- Stable selector (`role`, `label`).
- Trace/screenshot khi fail.

Không retry mù quá 2 lần.

## 10. CI

- PR gate: lint/typecheck/unit/backend e2e/Playwright/build.
- Postgres service.
- Cache pnpm.
- Artifact: Playwright HTML/trace, JUnit, screenshot.
- Nightly cho suite nặng.
- Không dùng production secret.

Taco-beauty: backend workflow `workflow_dispatch`; frontend chưa có Playwright. Đây là B-11.

## 11. Mutation check

Để chứng minh test thật:

- Bỏ constraint/guard → test phải đỏ.
- Đổi status favorite UNCLAIMED → 404 → test đỏ.
- Bỏ auth → test đỏ.
- Đổi tiền/ledger → test đỏ.

Nếu test vẫn xanh, test đang không bảo vệ invariant.

## 12. Checklist test harness tốt

- [ ] Clean checkout → chạy được.
- [ ] DB isolated.
- [ ] Seed idempotent.
- [ ] Auth helper.
- [ ] Fixture/builder.
- [ ] Contract assertion.
- [ ] Cleanup.
- [ ] Không phụ thuộc thứ tự.
- [ ] Chạy 2 lần xanh.
- [ ] Artifact khi fail.
- [ ] CI bắt buộc.
