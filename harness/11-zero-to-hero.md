# 11 — Zero to hero: lộ trình 8 tuần

Mỗi tuần 5–8 giờ. Nếu có kinh nghiệm, nén còn 4 tuần.

## Tuần 1 — Nhìn thấy vấn đề

**Đọc:** `01-what-is-harness.md`, `04-trends.md`.

**Làm:**

1. Chọn một task bạn hay làm với agent.
2. Chạy 3 lần chỉ với prompt. Ghi pass/fail, thời gian, lỗi.
3. Viết 5 subsystem hiện tại; chấm 0–5.
4. Ghi 3 failure mode: context, verification, scope.

**Deliverable:** `harness-audit.md` cá nhân.

## Tuần 2 — Repo là system of record

**Đọc:** `03-anatomy.md`, `12-templates.md`.

**Làm:**

1. Viết/ rút gọn `AGENTS.md` < 150 dòng.
2. Thêm `init.sh` chạy setup + verify baseline.
3. Thêm `feature_list.json` + `progress.md`.
4. Chạy lại task tuần 1; so sánh.

**Deliverable:** repo có instruction + state + init.

## Tuần 3 — Feedback loop

**Đọc:** `09-test-harness.md`.

**Làm:**

1. Liệt kê command verify hiện có.
2. Thêm một e2e thật cho luồng chính.
3. Viết `verify.sh` task-scoped + full.
4. Cố tình làm sai; xem test có bắt.

**Deliverable:** một lệnh verify xanh từ clean checkout.

## Tuần 4 — Scope + lifecycle

**Đọc:** `08-agent-harness.md`.

**Làm:**

1. Chia task thành feature nhỏ, mỗi feature có DoD.
2. Thêm handoff cuối session.
3. Thử session mới chỉ đọc file + git.
4. Đo intervention count.

**Deliverable:** session sau resume không cần chat.

## Tuần 5 — Test harness chuyên sâu

**Đọc:** `07-taco-beauty.md`, `09-test-harness.md`.

**Làm:**

1. Fixture/builder.
2. Auth/session helper.
3. Isolation cho write test.
4. Flake audit 10 lần chạy.

**Deliverable:** flake < 3%, test chạy 2 lần xanh.

## Tuần 6 — CI + observability

**Đọc:** `06-build-playbook.md`.

**Làm:**

1. PR gate: lint/typecheck/unit/e2e/build.
2. Artifact: trace/screenshot/JUnit.
3. Dashboard đơn giản: pass rate, time, flake.
4. Alert khi gate đỏ.

**Deliverable:** PR không merge được nếu gate đỏ.

## Tuần 7 — Loop + maker-checker

**Đọc:** `08-agent-harness.md`, `10-evaluation.md`.

**Làm:**

1. Goal loop cho một task lặp.
2. Maker-checker: generator + reviewer.
3. Đo intervention, cost, rework.
4. Viết failure taxonomy.

**Deliverable:** một loop chạy được, có stop condition.

## Tuần 8 — Graph + eval

**Đọc:** `04-trends.md`, `10-evaluation.md`.

**Làm:**

1. Vẽ workflow hiện tại thành graph.
2. Thêm fan-out/fan-in cho 2–3 lane độc lập.
3. Thêm human approval cho remote/deploy.
4. Tạo eval task set 10 task + hidden tests.

**Deliverable:** graph + eval report nhỏ.

---

## Bài tập xuyên suốt

1. **Ablation**: bỏ từng subsystem, đo delta.
2. **Failure attribution**: mỗi lỗi gán ENV/PRODUCT/CODE/FLAKY.
3. **Mutation**: bỏ constraint, xem test có đỏ.
4. **Cost**: đo token/thời gian mỗi task.
5. **Review**: đọc diff như reviewer khó tính.

## Checklist “hero”

- [ ] Có thể giải thích harness bằng 5 subsystem.
- [ ] Biết vì sao unit test không đủ.
- [ ] Biết tách generator/evaluator.
- [ ] Biết thiết kế feature list + DoD.
- [ ] Biết viết test harness isolated.
- [ ] Biết đo flake/cost/rework.
- [ ] Biết khi nào dùng loop/graph.
- [ ] Biết khi nào **không** dùng graph.
- [ ] Biết audit harness định kỳ.
- [ ] Biết dạy người khác.

## Tài liệu nên đọc lại

- `01-what-is-harness.md`
- `03-anatomy.md`
- `05-good-harness.md`
- `09-test-harness.md`
- `10-evaluation.md`
