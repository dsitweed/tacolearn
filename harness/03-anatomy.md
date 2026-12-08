# 03 — Giải phẫu một harness

Tài liệu này đi sâu từng lớp. Dùng nó như checklist audit: lớp nào yếu, sửa lớp đó trước.

```mermaid
flowchart TB
    subgraph H[Harness]
      I[Instructions]
      T[Tools]
      E[Environment]
      S[State]
      F[Feedback]
      SC[Scope]
      L[Lifecycle]
    end
    I --> Agent
    T --> Agent
    E --> Agent
    S --> Agent
    F --> Agent
    SC --> Agent
    L --> Agent
    Agent --> Work[Task output]
    Work --> F
```

---

## 1. Instructions

**Nhiệm vụ:** cho agent biết phải làm gì, đọc gì trước, luật nào không được vi phạm, done nghĩa là gì.

**Tốt:**

- Ngắn, có mục lục, trỏ đến docs chi tiết.
- Nêu command chạy/test thật.
- Nêu invariant cứng (không commit, không sửa generated, không remote).
- Nêu thứ tự đọc khi bắt đầu.

**Xấu:**

- Một file 2000 dòng.
- Lặp lại kiến thức đã có trong code/docs.
- Luật mơ hồ (“code cho sạch”).
- Không có definition of done.

**Taco-beauty:** `AGENTS.md` mạnh, nhưng nên giữ vai trò bản đồ; `documents/SYSTEM.md`, ADR, `PLAN-2DEV.md` là nơi đọc sâu.

---

## 2. Tools

**Nhiệm vụ:** cho agent đủ khả năng hành động, nhưng theo least privilege.

**Tốt:**

- Shell, read/write/edit, grep/glob, browser, LSP, test runner.
- Tool schema rõ; lỗi có hướng sửa.
- Approval cho lệnh nguy hiểm.
- Tool nào cũng có mục đích, không trùng chức năng.

**Xấu:**

- Tắt shell vì “sợ” → agent không chạy được test.
- Mở mọi quyền → agent xoá nhầm, đẩy remote.
- Quá nhiều tool trùng nhau → model chọn sai.

**Taco-beauty:** pnpm scripts, Prisma, Playwright, `rtk`, hooks, LSP; cần rule rõ cho remote/destructive.

---

## 3. Environment

**Nhiệm vụ:** làm môi trường tự mô tả và tái lập được.

**Tốt:**

- Lockfile, version runtime, Docker/devcontainer.
- DB test dùng-một-lần, seed xác định.
- Env validation fail-fast.
- Không phụ thuộc service thật nếu test không cần.

**Xấu:**

- “Chạy được trên máy tôi”.
- DB test là production.
- Seed thay đổi mỗi lần.
- Timezone/clock không cố định.

**Taco-beauty:** Postgres 17 tmpfs `:54329`, local JWKS, seed demo, `APP_TIMEZONE`; remote Supabase/Brevo vẫn là điểm yếu.

---

## 4. State

**Nhiệm vụ:** trạng thái sống ngoài context, để session sau tiếp tục.

**Tốt:**

- `progress.md`: đã làm/đang làm/kế tiếp/rủi ro.
- `feature_list.json`: feature, status, dependency, acceptance.
- Git log + commit nhỏ.
- Task ledger hoặc issue tracker.

**Xấu:**

- State chỉ nằm trong chat.
- Agent phải “nhớ lại”.
- File state cũ không ai cập nhật.
- Nhiều nguồn sự thật mâu thuẫn.

**Taco-beauty:** `progress.md`, `ISSUES.md`, `PLAN-2DEV.md`, git; thiếu `feature_list.json`/`progress.md` machine-readable.

---

## 5. Feedback

**Nhiệm vụ:** cho agent biết đúng/sai bằng bằng chứng chạy được.

**Tốt:**

- Nhiều tầng: lint → typecheck → unit → integration → e2e → smoke.
- Lỗi chỉ đúng file/dòng/hành vi.
- Test chạy nhanh, deterministic.
- Có artifact: log, trace, screenshot.

**Xấu:**

- Chỉ unit test với mock.
- Test xanh nhưng app không chạy.
- Flaky, retry mù.
- Agent tự chấm mình.

**Taco-beauty:** 180 unit, 192 Playwright, 16 backend suite; điểm yếu là role account, CI Playwright, một số suite ledger/sales.

---

## 6. Scope

**Nhiệm vụ:** giới hạn agent làm đúng một việc, đúng file, đúng tiêu chí.

**Tốt:**

- Một feature/task một lần.
- File ownership rõ.
- Definition of done cụ thể.
- Không mở scope ngoài task.

**Xấu:**

- “Tiện tay refactor”.
- Sửa file của lane khác.
- Done mơ hồ.
- Ôm nhiều feature rồi half-finish.

**Taco-beauty:** `PLAN-2DEV` có task ID, owner, file; cần enforce bằng worktree/commit nhỏ.

---

## 7. Lifecycle

**Nhiệm vụ:** chuẩn hoá bắt đầu và kết thúc session.

**Tốt:**

- `init.sh`: cài, check env, migrate, seed, verify baseline.
- Đầu session: đọc state, chọn một task.
- Cuối session: chạy verify, ghi progress, handoff, commit an toàn.
- Không để working tree bẩn nếu người sau cần.

**Xấu:**

- Mỗi session bắt đầu bằng đoán.
- Kết thúc không ghi gì.
- Để lại process/DB/container chạy nền.
- Commit nửa vời.

**Taco-beauty:** đã có `tools/harness/init.sh`; thiếu handoff chuẩn và dọn state cuối session.

---

## 8. Tám component (Harness²)

| Component | Câu hỏi | Taco-beauty |
|---|---|---|
| System prompt | Vai trò/luật | `AGENTS.md` + prompt template |
| Guardrails | Quyền/approval | remote rules, destructive guard |
| Memory | Bài học/state dài hạn | PROJECT/ISSUES/ADR |
| Tool guidance | Khi nào dùng tool nào | tool descriptions, skills |
| Subagents | Chia việc/kiểm tra | `task` agents, reviewer/scout |
| Skills | Quy trình đóng gói | repo rules; không cài skill local |
| Scripts | Tự động hoá | `tools/harness/*`, pnpm scripts |
| Plugins | Mở rộng seam | chưa cần |

---

## 9. Capability seam

Một seam tốt:

- Có interface nhỏ, ổn định.
- Có implementation thay thế được.
- Có test ở seam, không test internals.
- Có lỗi taxonomy rõ.

Ví dụ taco-beauty:

- `packages/contracts` — seam hợp đồng API.
- `common/availability/availability.engine.ts` — seam availability duy nhất.
- `common/time/*` — seam thời gian/timezone.
- `e2e/support/*` — seam test.
- `test/harness/app.ts` — seam bootstrap backend e2e.

---

## 10. Error taxonomy

Đừng để “test failed” chung chung. Phân loại:

| Loại | Ví dụ | Hành động |
|---|---|---|
| `ENV` | DB/Supabase/network thiếu | skip/BLOCKED-ENV, không sửa code |
| `PRODUCT` | spec mơ hồ, thiếu quyết định | chọn conservative, ghi DECISION |
| `CODE` | logic sai | sửa + test |
| `FLAKY` | test không ổn định | sửa wait/seed/isolation, không retry mù |

Taco-beauty dùng đúng taxonomy này trong `PLAN-2DEV` §7.8.

---

## 11. Checklist audit nhanh

- [ ] `AGENTS.md` < 150 dòng, có command verify.
- [ ] Có `init.sh` chạy từ clean checkout.
- [ ] Có state file cập nhật cuối session.
- [ ] Có ít nhất một e2e thật, không mock toàn bộ.
- [ ] Có definition of done khách quan.
- [ ] Có scope/file ownership.
- [ ] Có handoff.
- [ ] Có CI chạy verification.
- [ ] Có cách reset môi trường an toàn.
- [ ] Có audit định kỳ.
