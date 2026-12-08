# 01 — Harness là gì?

## 1. Một phép so sánh

Bạn nhận một kỹ sư mới vào repo không README, không biết chạy test, không biết service nào cần bật. Người đó vẫn có thể viết code, nhưng phần lớn thời gian sẽ tốn vào việc đoán môi trường và sửa sai.

Agent cũng vậy, nhưng tệ hơn: nó **không hỏi được đồng nghiệp**. Nó chỉ thấy file trong repo và command được phép chạy. Harness là tất cả những gì bạn dựng quanh nó để nó không phải đoán.

> OpenAI: repo **là** spec. Anthropic: state, recovery và progress phải tường minh.
> Cả hai nói cùng một điều: **hạ tầng kỹ thuật ngoài model quyết định bao nhiêu năng lực của model được hiện thực hoá.**

## 2. Định nghĩa làm việc

```text
Harness = môi trường + hướng dẫn + công cụ + trạng thái + phản hồi + phạm vi + vòng đời
```

Một định nghĩa khác, thực dụng hơn:

> Harness là **hệ thống biến ý định thành hành vi đúng, lặp lại được, có bằng chứng**.

Không có harness, agent vẫn có thể may mắn đúng. Có harness, agent **khó sai hơn** và khi sai thì lỗi lộ ra sớm.

## 3. Ba nghĩa của “harness”

### 3.1 Agent harness

Là hệ thống quanh model để nó làm việc như agent:

```text
System prompt + tools + memory + skills + subagents + scripts + plugins + guardrails
```

Đại diện: DeepSeek Harness, Harness², Claude Code, Codex, Pi.

### 3.2 Test harness

Là hạ tầng chạy test:

```text
Environment + fixtures + auth/session + driver + assertions + orchestration + report
```

Đại diện trong taco-beauty: backend `test/*`, frontend `e2e/support/*`, `tools/harness/*`.

### 3.3 CI/CD platform harness

Là nền tảng vận hành: source control, pipeline, môi trường dev, artifact registry.

Đại diện: Harness Open Source (kế thừa Drone), GitHub Actions, GitLab CI.

Ba nghĩa này giao nhau ở chỗ đều là **hạ tầng tạo feedback**, nhưng không thay thế nhau.

## 4. Harness vs prompt vs loop vs graph

| Tầng | Câu hỏi | Ví dụ |
|---|---|---|
| Prompt engineering | Nói gì với model? | “Hãy sửa bug này” |
| Context engineering | Đưa gì vào context? | File nào, doc nào, tool nào |
| **Harness engineering** | Hệ thống quanh model gồm gì? | AGENTS.md, test, state, scope, lifecycle |
| Loop engineering | Tự động lặp thế nào? | Goal loop, timer loop, maker-checker |
| Graph engineering | Nhiều bước/nhiều agent nối ra sao? | Node, edge, shared state, routing, HITL |

Một loop chỉ là graph có một node. Khi cần song song, rollback, shared state, human approval — nó thành graph.

## 5. Hai mô hình 5 subsystem

Khóa Learn Harness dùng hai cách chia, cả hai đều hữu ích.

### 5.1 Mô hình vận hành (README / harness-creator)

| Subsystem | Artifact tối thiểu | Câu hỏi |
|---|---|---|
| **Instructions** | `AGENTS.md` / `CLAUDE.md` | Làm gì, theo thứ tự nào, đọc gì trước? |
| **State** | `feature_list.json`, `progress.md` | Đã làm gì, đang làm gì, tiếp theo? |
| **Verification** | `init.sh`, test/lint/typecheck | Bằng chứng nào chứng minh xong? |
| **Scope** | feature/dependency/DoD | Được làm đến đâu? |
| **Lifecycle** | handoff, end-of-session | Session sau bắt đầu thế nào? |

### 5.2 Mô hình năng lực (Lecture 02)

| Subsystem | Artifact | Câu hỏi |
|---|---|---|
| **Instructions** | `AGENTS.md` | Luật và đường đi |
| **Tools** | shell, files, browser, MCP | Agent làm được gì? |
| **Environment** | lockfile, Docker, devcontainer | Môi trường có tái lập được? |
| **State** | progress, git, task ledger | Trạng thái có bền? |
| **Feedback** | test, lint, typecheck, smoke | Agent biết đúng/sai bằng gì? |

Cách dùng thực tế: dùng **mô hình vận hành** để audit repo, dùng **mô hình năng lực** để audit môi trường và tool.

## 6. Tám component của Harness²

Harness² xem harness như tám thành phần có thể sửa:

1. **System prompt** — vai trò, luật, cách làm việc.
2. **Guardrails** — quyền, approval, policy, budget.
3. **Memory** — state bền, bài học, context dài hạn.
4. **Tool guidance** — khi nào dùng tool nào, schema, lỗi.
5. **Subagents** — chia việc, chuyên môn hoá, kiểm tra độc lập.
6. **Skills** — quy trình đóng gói, tái sử dụng.
7. **Scripts** — tự động hoá lặp lại.
8. **Plugins** — mở rộng capability seam.

Đây là checklist thiết kế: mỗi thành phần sửa được, đo được, rollback được.

## 7. Giải phẫu test harness

```text
Environment  → DB, service, seed, env vars, timezone
Fixtures     → salon/stylist/menu/shift/customer
Auth/Session → Supabase token, Taco cookie, role
Driver       → Supertest, Playwright, Prisma
Assertions   → envelope, contract, DB invariant, UI invariant
Orchestration→ serial/parallel, reset, cleanup, retry policy
Report       → HTML, trace, JUnit, screenshot, coverage
```

Thiếu lớp nào, test sẽ “đúng trên máy tôi” hoặc tạo false confidence.

## 8. Harness không phải là gì?

- Không phải một prompt dài.
- Không phải bộ test càng nhiều càng tốt.
- Không phải mock mọi thứ để test luôn xanh.
- Không phải framework mới thay cho quy trình.
- Không phải “agent tự thấy đúng”.
- Không phải thứ chỉ chạy trên máy của một người.

## 9. Công thức trực giác

```text
Kết quả = Năng lực model × Chất lượng harness × Độ rõ task
```

Model tăng thì trần tăng, nhưng harness kém vẫn làm kết quả dao động lớn. Harness tốt **giảm variance** và **tăng xác suất hoàn thành**.

## 10. Bài tập

1. Lấy một task bạn vừa làm với agent. Viết ra 5 subsystem và cái nào yếu nhất.
2. Chạy cùng task với: (a) chỉ prompt, (b) thêm AGENTS.md, (c) thêm verify command, (d) thêm progress log. Ghi lại khác biệt.
3. Liệt kê 3 chỗ agent “muốn làm nhưng không biết cách” (Gulf of Execution) và 3 chỗ “không biết mình đã đúng chưa” (Gulf of Evaluation).
