# 08 — Agent harness: dùng coding agent đúng cách

## 1. Hợp đồng tối thiểu

Agent cần biết:

1. Đang ở đâu (repo, stack, trạng thái).
2. Được làm gì, không được làm gì.
3. Đọc gì trước.
4. Done nghĩa là gì.
5. Kiểm tra bằng lệnh nào.
6. Ghi state ở đâu.

Thiếu một mục, agent sẽ đoán.

## 2. AGENTS.md là bản đồ, không phải bách khoa

Nên có:

- Mục tiêu repo, stack, version.
- Command setup/test/lint/build.
- Invariant cứng.
- Nơi đọc sâu (`documents/SYSTEM.md`, ADR, design).
- Definition of done.
- Scope/ownership.

Không nên:

- Dán toàn bộ schema/API.
- Lặp lại code.
- Luật mơ hồ.
- File quá dài.

## 3. State machine của một session

```text
START
  1. Đọc AGENTS.md + RULES.md
  2. Chạy init/verify baseline
  3. Đọc feature_list/progress/git log
SELECT
  4. Chọn đúng một task
EXECUTE
  5. Làm trong scope
  6. Chạy verify hẹp
  7. Đỏ → sửa, tối đa 3 lần
WRAP
  8. Chạy gate
  9. Ghi progress/handoff
 10. Commit an toàn (nếu được phép)
 11. Dọn process/DB
```

## 4. Feature list và progress

`feature_list.json`:

```json
{
  "features": [
    {
      "id": "A-01",
      "title": "Notifications 500",
      "status": "DONE",
      "dependsOn": [],
      "acceptance": "Playwright /account/notifications = 200",
      "evidence": "36 passed, 33 skipped",
      "files": ["src/lib/account/notification-filter.ts"]
    }
  ]
}
```

`progress.md`:

```markdown
# Progress

## Done
- A-01 ... evidence ...

## In progress
- A-11 ... next step ...

## Next
- B-11 CI ...

## Risks
- role accounts missing
```

## 5. Worktree isolation

Mỗi task/agent một worktree:

```bash
git worktree add ../taco-a01 -b ai/a01
```

Lợi ích: không giẫm file, không tranh index, rollback dễ. Với repo nhỏ có thể dùng branch + stash, nhưng worktree sạch hơn.

## 6. Subagent

Dùng khi:

- Task độc lập, file không giao nhau.
- Cần scout/review song song.
- Cần chuyên môn (security, perf).

Không dùng khi:

- Task quá nhỏ.
- Cần shared context lớn.
- File chồng lấn.

Subagent phải nhận đủ context; không giả định nó thấy chat.

## 7. Maker-checker

- **Generator**: làm feature.
- **Checker**: chạy test, review diff, kiểm invariant.
- Checker nên “khó tính”, không phải cùng agent tự chấm.
- Có thể là subagent reviewer + test suite.

## 8. Loop engineering

Ba loop cơ bản:

1. **Goal loop**: lặp đến khi mục tiêu đạt.
2. **Timer loop**: chạy theo lịch.
3. **Maker-checker loop**: generator → checker → fix.

Mỗi loop cần:

- State file.
- Stop condition.
- Budget.
- Failure taxonomy.
- Human checkpoint.

## 9. Graph engineering

Dùng graph khi:

- Nhiều task song song.
- Cần shared state.
- Cần rollback.
- Cần human approval.
- Có dependency phức tạp.

Không dùng graph khi một loop tuyến tính đủ.

Graph tối thiểu:

```mermaid
flowchart LR
  Plan --> FanOut
  FanOut --> A[Account]
  FanOut --> B[Public]
  FanOut --> C[Ops]
  A --> Join
  B --> Join
  C --> Join
  Join --> Verify
  Verify -->|fail| Fix
  Fix --> Verify
  Verify -->|pass| Human
  Human --> Done
```

## 10. Guardrails cho taco-beauty

- Chỉ local: không push/deploy/migration remote.
- Không commit nếu người dùng chưa yêu cầu.
- Không sửa `src/generated/**`.
- Không dùng production DB cho test.
- Không log PII/secret.
- Destructive command phải hỏi.
- Remote config do người dùng làm.

## 11. Chạy AI dài (20h)

Dùng `PLAN-2DEV` §7:

- Task queue có trạng thái.
- Gate theo wave.
- 3 lần đỏ → BLOCKED + phân loại.
- Không dừng giữa wave.
- Sau compaction: đọc lại queue + git, không dựa trí nhớ.
- Báo cáo cuối: done/blocked/deferred, commit, rủi ro, checklist remote.

## 12. Anti-pattern

- Agent tự nói “done” không chạy gì.
- Sửa nhiều feature một lúc.
- Không đọc state cũ.
- Retry mù.
- Ôm file của lane khác.
- Để working tree bẩn.
- Không ghi handoff.
