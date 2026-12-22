# Harness — tacolearn

Bộ tài liệu + tooling vận hành agent trong repo này. Phần lý thuyết `00`–`13`
được chép từ khóa harness của taco-beauty để tra cứu offline; phần áp dụng cho
tacolearn là `07-tacolearn.md`, `feature_list.json`, `HANDOFF.md`, và code dưới
`tools/harness/`.

## Đọc theo thứ tự

1. `07-tacolearn.md` — trạng thái thật của repo + lộ trình.
2. `../tools/harness/README.md` — lệnh và luật của gate.
3. `feature_list.json` — task, acceptance, evidence, nợ đã biết.
4. `HANDOFF.md` — điểm resume sau compaction.
5. `03-anatomy.md`, `06-build-playbook.md` — lý thuyết nền khi cần.

## Chạy

```bash
tools/harness/doctor.sh
tools/harness/init.sh --with-db
tools/harness/verify.sh full
```

## Trạng thái gate (2026-12-08)

| Mode | Trạng thái | Bằng chứng |
|---|---|---|
| `checks` | xanh | 6/6 invariant |
| `typecheck` | xanh | backend + frontend `tsc --noEmit` exit 0 |
| `lint` | xanh | backend + frontend `lint:check` exit 0 |
| `unit` | xanh | backend 10 suite/34 test; frontend 2 suite/8 test |
| `backend` (e2e) | xanh | 1 suite/3 test trên DB dùng-một-lần |
| `frontend` (e2e) | xanh | Playwright register → login → dashboard trên cùng DB; 1 passed (14.6s), cổng riêng, không reuse server |
| `full` | xanh | checks + typecheck + lint + unit + backend + frontend + `nest build` (161.7s) |
| CI | xanh cục bộ | `.github/workflows/harness.yml` chạy đúng chuỗi `full` |

Tất cả mode đều là gate thật. Không thêm lỗi mới vào bất kỳ mode nào. Nợ còn lại
duy nhất là lần chạy GitHub Actions remote đầu tiên (H-09).

## Luật

- Một pnpm workspace ở root (`packages/contracts/`, `backend/`, `frontend/`), một `pnpm-lock.yaml`; chạy `pnpm install` từ root, filter package khi cần.
- Harness chỉ nói chuyện với Postgres local `tacolearn_e2e*`; mọi script từ chối
  URL remote. `backend/.env` trỏ Supabase chỉ dùng cho dev thủ công.
- `backend/src/generated/**` là artifact sinh ra; sửa Prisma schema rồi generate,
  không sửa tay. API contract nằm ở `packages/contracts/src`; sau khi sửa phải
  build contracts và chạy `pnpm openapi:generate`.
- Task state nằm trong `feature_list.json`; khi context bị cắt, đọc
  `HANDOFF.md` + `git status` trước khi làm tiếp.
