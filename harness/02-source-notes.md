# 02 — Ghi chú bốn nguồn

Bốn repo không cùng loại. Đọc đúng bản chất để không bê sai thứ.

| Nguồn | Loại | Học gì | Không bê gì |
|---|---|---|---|
| DeepSeek Harness | Agent harness | Plugin/microkernel, capability seam, event, lifecycle, state | Toàn bộ framework/Cordis |
| Learn Harness Engineering | Khóa học | 5 subsystem, loop/graph, verification, maker-checker | Không cần “khóa học” trong repo |
| Harness Open Source | CI/CD platform | Pipeline, Gitspaces, artifact, secret | Không self-host khi đã có GitHub Actions |
| Harness² | Research harness | Recursive harnessing, 8 component, eval | Không chạy benchmark khi chưa có task set |

---

## 1. DeepSeek Harness

**Bản chất:** agent harness mã nguồn mở, TypeScript, MIT, “Everything is a Plugin”, xây trên Cordis. Developer preview; API có thể breaking.

### Ý tưởng kiến trúc đáng học

- **Microkernel + plugin**: kernel nhỏ, mọi năng lực là plugin.
- **Capability seam**: filesystem, LSP, provider, tool, storage… đều có ranh giới rõ.
- **Event pipeline**: turn, tool call, compaction, lifecycle là event có taxonomy.
- **Session persistence**: state sống ngoài context; resume được.
- **Compaction**: nén khi context căng, có recovery.
- **Agent lifecycle/ownership**: ai sở hữu agent, khi nào park/kill/revive.
- **Tool schema trong prompt assembly**: schema tool là một phần của context.
- **Structured error taxonomy**: lỗi có loại, có cách xử lý.
- **Filesystem per session cwd**: mỗi session có workspace riêng.

### Bài học cho taco-beauty

- Không cần plugin kernel. Nhưng nên có **seam**: `common/availability`, `common/time`, `packages/contracts`, `e2e/support`.
- Không cần event bus phức tạp. Nhưng test và tool nên có **error taxonomy**: ENV / PRODUCT / CODE / FLAKY.
- Không cần session persistence kiểu DeepSeek. Nhưng `progress.md` + `PLAN-2DEV.md` + git là state phải đọc lại sau compaction.

### Không nên

- Không đưa Cordis/plugin runtime vào backend Nest.
- Không coi “nhiều plugin” là mục tiêu. Seam rõ mới là mục tiêu.

---

## 2. Learn Harness Engineering

**Bản chất:** khóa học project-based, 14 lecture + 8 project + resource library + skill `harness-creator` + `audit-harness.sh`. Ngôn ngữ: 16 bản, có tiếng Việt.

### Nội dung cốt lõi

- **5 subsystem** (hai cách chia, xem `01-what-is-harness.md`).
- **Repo là system of record**; AGENTS.md là bản đồ, không phải bách khoa.
- **Progress/state trên đĩa**; session sau đọc lại.
- **Verification đa tầng**: lint/typecheck → test → end-to-end.
- **Scope một feature/lần**, definition of done rõ.
- **Maker-checker**: tách người làm và người kiểm.
- **Loop engineering**: goal loop, timer loop, maker-checker loop.
- **Graph engineering**: node, edge, shared state, routing, parallel fan-out/fan-in, rollback, human approval.
- **Ablation**: bỏ từng subsystem để đo đóng góp.
- **Harness cũng rot**: audit định kỳ.

### Case study đáng nhớ

Cùng model, cùng prompt “build a 2D retro game editor”:

| Cách chạy | Thời gian | Chi phí | Kết quả |
|---|---:|---:|---|
| Bare agent | 20 phút | $9 | Không chơi được |
| Planner + generator + evaluator | 6 giờ | $200 | Core gameplay chạy |

Khác biệt không nằm ở model, mà ở harness.

### Bài học cho taco-beauty

- Dùng `AGENTS.md` hiện có làm instruction, nhưng giữ ngắn và trỏ đến docs.
- Thêm `feature_list.json`/progress nếu muốn agent chạy dài.
- Dùng `PLAN-2DEV.md` §7 như một loop/graph gần đúng: task queue, owner, gate, 3-strike.
- Dùng `e2e/support/*` làm verification layer; đừng tạo harness thứ hai.

---

## 3. Harness Open Source

**Bản chất:** nền tảng dev end-to-end: source control, CI/CD pipeline, Gitspaces, artifact registry. Là hậu duệ tinh thần của Drone. Go + Apache 2.0.

### Đáng học

- **Pipeline as code** gắn với repo.
- **Ephemeral developer environments** (Gitspaces).
- **Artifact registry** cho build/test artifact.
- **Secret/policy** là phần của pipeline, không phải việc phụ.
- **UI + API + CLI** cho cùng một mô hình.

### Bài học cho taco-beauty

- GitHub Actions + Render + Vercel đã đủ cho pilot.
- Học cách **pipeline là một phần của harness**: lint/typecheck/test/build/deploy phải chạy tự động, có artifact.
- Không self-host Harness OSS: chi phí vận hành > lợi ích ở quy mô này.

---

## 4. Harness² (Google Research)

**Bản chất:** framework nghiên cứu **recursive agent harnessing**. Model weights cố định; harness được sửa và tối ưu qua task.

### Hai mức đệ quy

1. **Task-level recursion**: với task hiện tại, chạy **Propose → Probe → Compose**:
   - Propose: đề xuất sửa harness (invariant/domain).
   - Probe: chạy candidate trên cùng task, so sánh hành vi.
   - Compose: ghép harness tốt hơn từ bằng chứng.
2. **Harnessing-level recursion**: sau mỗi task, cập nhật “improvement harness” bằng harness đã adopt + bài học có bằng chứng.

### Hai chế độ

- **Parallel**: nhiều candidate, khám phá rộng.
- **Sequential**: tinh chỉnh sâu qua nhiều bước.

### Tám component

System prompt, guardrails, memory, tool guidance, subagents, skills, scripts, plugins.

### Eval

- Benchmark: JobBench, LAB, WorkBuddy.
- `harness2-judge` chấm, `harness2-report` báo cáo.
- Giữ cố định benchmark/executor/subset/k/mode/seed khi so sánh.
- Rủi ro: executor có mạng có thể tải rubric/đáp án. Phải chặn host nếu eval nghiêm túc.

### Bài học cho taco-beauty

- **Chưa nên** chạy recursive harnessing: cần task suite + judge + chi phí + nhiều lần lặp.
- Nhưng có thể áp dụng tinh thần:
  - Mỗi task sửa harness (spec, fixture, script) nếu lặp lại.
  - Ghi bài học vào `PLAN-2DEV`/`ISSUES`/ADR.
  - Đo before/after bằng pass rate, flake rate, intervention count.
- 8 component là checklist audit agent harness.

---

## 5. Bảng so sánh

| Câu hỏi | DeepSeek | Learn Harness | Harness OSS | Harness² |
|---|---|---|---|---|
| Đối tượng | Agent runtime | Coding agent | DevOps team | Research/eval |
| Đơn vị | Plugin/seam | Subsystem | Pipeline/env | Component/recursion |
| State | Session/event store | progress/git | Pipeline/artifact | Library/evidence |
| Verification | Tool/runtime | Test/lint/e2e | Pipeline checks | Benchmark/judge |
| Mức trưởng thành | Developer preview | Course | Production OSS | Research |
| Dùng cho taco-beauty | Học kiến trúc | Học & áp dụng | Tham khảo CI/CD | Tương lai, không bây giờ |

---

## 6. Nguồn

- DeepSeek Harness: <https://github.com/deepseek-ai/deepseek-harness>
- Learn Harness Engineering: <https://github.com/walkinglabs/learn-harness-engineering>
- Harness Open Source: <https://github.com/harness/harness>
- Harness²: <https://github.com/google-research/harness2>
- OpenAI harness engineering, Anthropic long-running agents/harness design (được trích trong khóa học).
