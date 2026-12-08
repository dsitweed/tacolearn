# 06 — Playbook xây harness từ zero

Playbook này độc lập với framework. Áp dụng cho repo bất kỳ; phần taco-beauty ở `07-taco-beauty.md`.

## 0. Nguyên tắc

- Bắt đầu nhỏ, chạy được, rồi mới mở rộng.
- Ưu tiên feedback loop hơn tài liệu.
- Một nguồn sự thật cho mỗi loại thông tin.
- Không thêm dependency nếu script đủ.
- Mỗi bước phải có acceptance khách quan.

## 1. Audit hiện trạng (0.5 ngày)

1. Đọc `AGENTS.md`/`README`/manifest.
2. Chạy thử: install, typecheck, lint, unit, e2e, build.
3. Ghi baseline: lệnh nào xanh/đỏ, mất bao lâu.
4. Liệt kê state file, CI, seed, auth, browser.
5. Chấm 5 subsystem 0–5.

Output: `harness-audit.md` với baseline + điểm + top 3 gap.

## 2. Dựng environment (0.5–1 ngày)

- Lock runtime + package manager.
- Docker/DB dùng-một-lần.
- Seed idempotent.
- Env validation fail-fast.
- Timezone/clock cố định.
- Script `init.sh`.

Acceptance: clean checkout → `init.sh` → app/test chạy được, không bước tay.

## 3. Viết instructions (0.5 ngày)

- `AGENTS.md` < 150 dòng: mục tiêu, stack, command, invariant, nơi đọc sâu.
- Tách docs dài.
- Nêu definition of done.
- Nêu scope/ownership.

Acceptance: người mới/agent đọc 5 phút biết bắt đầu ở đâu.

## 4. State + scope (0.5 ngày)

- `feature_list.json`: id, title, status, dependsOn, acceptance, evidence.
- `progress.md`: đã làm/đang làm/kế tiếp/rủi ro.
- Task ledger hoặc issue tracker.
- Rule một feature/lần.

Acceptance: session mới đọc state, chọn đúng task, không hỏi lại.

## 5. Verification (1–2 ngày)

Thứ tự:

1. Typecheck.
2. Lint.
3. Unit.
4. Integration/API.
5. E2E.
6. Smoke/axe/perf nếu cần.

Mỗi tầng có command rõ, thời gian mục tiêu. Viết `verify.sh` cho task-scoped và full.

Acceptance: cố tình làm sai → test đỏ đúng chỗ; sửa → xanh.

## 6. Test harness (1–2 ngày)

- Test DB isolated.
- Fixture/builder.
- Auth/session helper.
- Driver (Supertest/Playwright).
- Assertion envelope/contract/DB invariant.
- Cleanup.
- Report.

Acceptance: test chạy 2 lần liên tiếp xanh; không phụ thuộc thứ tự.

## 7. Lifecycle (0.5 ngày)

- `init.sh`.
- Đầu session: đọc state, chọn task.
- Cuối session: verify, ghi progress, handoff, commit an toàn.
- Dọn process/DB.

Acceptance: session sau resume được chỉ từ file + git.

## 8. CI (0.5–1 ngày)

- PR gate: lint/typecheck/unit/e2e/build.
- Artifact: test report, trace, screenshot.
- Cache dependency.
- Secret an toàn.
- Nightly cho suite nặng.

Acceptance: PR không merge được nếu gate đỏ.

## 9. Loop/graph (khi cần)

- Goal loop: một mục tiêu, kiểm tra lặp.
- Timer loop: chạy theo lịch.
- Maker-checker: generator + evaluator.
- Graph: fan-out/fan-in, shared state, rollback, HITL.

Chỉ làm khi loop đơn giản đã ổn và có metric.

## 10. Ablation

Giữ model/task cố định, bỏ từng subsystem:

- Bỏ instructions.
- Bỏ verification.
- Bỏ state.
- Bỏ scope.
- Bỏ lifecycle.

Đo pass rate, thời gian, intervention. Kết quả chỉ là bằng chứng phụ; muốn tìm bottleneck phải đọc failure log.

## 11. 30/60/90 ngày

### 30 ngày

- Audit + init + verify + CI cơ bản.
- 1 e2e luồng chính.
- State file.

### 60 ngày

- Role-based e2e.
- Fixture/builder.
- Flake < 3%.
- Artifact + dashboard.

### 90 ngày

- Maker-checker.
- Worktree isolation.
- Loop cho task lặp.
- Eval suite nhỏ (hidden tests).

## 12. Acceptance cuối

- [ ] Clean checkout → một lệnh xanh.
- [ ] Không bước tay.
- [ ] Test deterministic, chạy 2 lần.
- [ ] Có state + handoff.
- [ ] CI bắt buộc.
- [ ] Có evidence artifact.
- [ ] Có audit định kỳ.
- [ ] Có owner.
