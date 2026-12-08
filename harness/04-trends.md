# 04 — Trend harness 2024–2026

## 1. Chuỗi tiến hoá

```text
Prompt engineering
  → Context engineering
    → Harness engineering
      → Loop engineering
        → Graph engineering
```

- **Prompt**: nói gì.
- **Context**: đưa gì vào cửa sổ context.
- **Harness**: hệ thống quanh model.
- **Loop**: tự động lặp, goal/timer/maker-checker.
- **Graph**: nhiều node/agent, shared state, routing, HITL.

Điểm chung: model không đổi, **hạ tầng quyết định reliability**.

## 2. Mười trend chính

### 2.1 Harness như sản phẩm

DeepSeek Harness, Claude Code, Codex, Cursor, Pi đều đầu tư vào harness: tool, memory, compaction, subagent, hooks, permission. Model là một phần; harness là phần còn lại.

### 2.2 Plugin/microkernel + capability seam

DeepSeek: “Everything is a Plugin”, kernel nhỏ, capability seam cho filesystem/LSP/provider/tool. Xu hướng: composable, thay thế được, test ở seam.

### 2.3 State bền vững

Session persistence, progress log, feature list, worktree, external state. Không dựa vào “model nhớ”.

### 2.4 Verification-first

Test/lint/typecheck/e2e là bằng chứng. Tách generator/evaluator; maker-checker; hidden tests; mutation checking.

### 2.5 Recursive harness optimization

Harness²: harness là artifact sửa được; Propose–Probe–Compose; task-level + harnessing-level recursion; evidence library. Model weights cố định.

### 2.6 Loop → Graph

Từ một vòng lặp sang graph: node, edge, shared state, routing, fan-out/fan-in, rollback, human approval. Xu hướng này đi kèm “orchestration tax”: graph chỉ đáng khi lợi ích > chi phí phối hợp.

### 2.7 Isolation

Git worktree, sandbox, container, ephemeral DB, Gitspaces. Agent A không phá state agent B.

### 2.8 Observability & cost

Trace, tool log, token/cost, failure taxonomy, artifact. Không nhìn thấy thì không sửa được. Cost trở thành first-class.

### 2.9 Evaluation như sản phẩm

Benchmark, rubric, judge, pass@k, regression. Harness² dùng JobBench/LAB/WorkBuddy; Learn Harness dùng project-based ablation.

### 2.10 CI/CD platform hoá

Harness Open Source, GitHub Actions, Gitspaces, artifact registry. Pipeline là một phần của harness, không phải việc phụ.

## 3. Đâu là bền, đâu là hype?

| Bền | Hype/ngữ cảnh |
|---|---|
| State trên đĩa | “Agent tự nhớ mọi thứ” |
| Verification thật | “Test xanh là xong” |
| Scope rõ | “Cứ để agent tự quyết” |
| Maker-checker | “Self-review đủ tốt” |
| Isolation | “Chạy chung DB cũng được” |
| Observability | “Không cần log” |
| Plugin seam | “Cài thật nhiều plugin” |
| Graph khi cần | “Graph cho mọi thứ” |
| Eval có kiểm soát | “Benchmark công khai là đủ” |

## 4. Hệ quả cho taco-beauty

- Không cần DeepSeek runtime; cần **seam** và **state**.
- Không cần Harness²; cần **verify loop** và **task ledger** trước.
- Không self-host Harness OSS; cần **CI chạy Playwright + e2e**.
- Trend quan trọng nhất với repo này: **verification-first + isolation + role-based e2e**.

## 5. Bài tập

1. Chọn một trend, tìm 2 ví dụ thật trong repo này.
2. Viết 1 trend bạn cho là hype và lý do.
3. Vẽ workflow hiện tại của bạn dưới dạng loop; thêm một evaluator node.
