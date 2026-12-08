# 12 — Templates

Copy và chỉnh. Không dùng nguyên xi nếu không hợp repo.

## 1. AGENTS.md tối thiểu

```markdown
# <Repo> — Agent guide

## Mục tiêu
<1–3 câu>

## Stack
- <runtime/version>
- <package manager>
- <DB/service>

## Bắt đầu
```bash
<install>
<init>
```

## Verify
- Typecheck: `<cmd>`
- Lint: `<cmd>`
- Unit: `<cmd>`
- E2E: `<cmd>`
- Full: `<cmd>`

## Invariant
- Không commit nếu chưa được yêu cầu.
- Không sửa `<generated>`.
- Không chạy migration/seed remote.
- Không log PII/secret.

## Đọc sâu
- Kiến trúc: `<path>`
- Domain: `<path>`
- ADR: `<path>`
- Task/state: `<path>`

## Done
- Test liên quan xanh sau lần sửa cuối.
- Có evidence (lệnh + output).
- Không mở scope ngoài task.
```

## 2. RULES.md (sticky)

```markdown
# Rules

- Chỉ local; không push/deploy/migration remote.
- Không commit trừ khi được yêu cầu.
- Destructive command phải hỏi.
- Không bịa output; không báo pass khi chưa chạy.
- Sau compaction: đọc lại task state + git, không dựa trí nhớ.
```

## 3. feature_list.json

```json
{
  "updatedAt": "2026-12-03",
  "features": [
    {
      "id": "A-01",
      "title": "Notifications 500",
      "status": "DONE",
      "dependsOn": [],
      "acceptance": "Playwright /account/notifications?filter=unread = 200",
      "evidence": "36 passed, 33 skipped",
      "files": ["apps/frontend/src/lib/account/notification-filter.ts"],
      "owner": "A"
    },
    {
      "id": "A-11",
      "title": "Account 4 states",
      "status": "DONE",
      "dependsOn": ["A-01", "A-02"],
      "acceptance": "4 screens × 4 states pass",
      "evidence": "48/48 Playwright",
      "files": ["apps/frontend/e2e/account/account-states.spec.ts"],
      "owner": "A"
    }
  ]
}
```

## 4. progress.md

```markdown
# Progress

## Done
- A-01: ... evidence ...
- A-02: ... evidence ...

## In progress
- A-11: next step ...

## Next
- B-11 CI ...

## Decisions
- DECISION: ... lý do ...

## Risks / Blocked
- ENV: thiếu E2E role accounts.
```

## 5. init.sh

```bash
#!/usr/bin/env bash
set -euo pipefail

# Refuse remote DB
DB_URL="${DATABASE_URL:-postgresql://taco:taco@127.0.0.1:54329/taco_e2e}"
case "$DB_URL" in
  *localhost*|*127.0.0.1*) ;;
  *) echo "Refuse non-local DB" >&2; exit 1 ;;
esac

pnpm install --frozen-lockfile
pnpm --filter @taco/contracts build
pnpm --filter @taco/backend db:deploy
SEED_DEMO_CATALOGUE=true pnpm --filter @taco/backend db:seed
pnpm --filter @taco/web exec playwright install chromium
```

## 6. verify.sh

```bash
#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-unit}"
case "$MODE" in
  unit)
    pnpm --filter @taco/contracts build
    pnpm --filter @taco/web typecheck
    pnpm --filter @taco/web lint
    pnpm --filter @taco/web test:unit
    pnpm --filter @taco/backend typecheck
    ;;
  backend)
    pnpm --filter @taco/backend test:e2e
    ;;
  e2e)
    pnpm --filter @taco/web exec playwright test \
      --project=desktop --project=tablet --project=mobile
    ;;
  *) echo "usage: $0 [unit|backend|e2e]" >&2; exit 2 ;;
esac
```

## 7. Task spec

```markdown
# <ID> — <title>

## Goal
<one sentence>

## Non-goals
- ...

## Files
- ...

## Acceptance
- [ ] <command> green
- [ ] evidence: <output>

## Risks
- ...

## Rollback
- ...
```

## 8. Eval task

```json
{
  "id": "eval-auth-reset",
  "repo": "taco-beauty",
  "baseCommit": "<sha>",
  "task": "Fix reset link landing on home",
  "hiddenTests": ["auth.spec.ts"],
  "budget": { "minutes": 60, "usd": 2 },
  "rubric": {
    "pass": "hidden tests green + no console error",
    "partial": "one test green",
    "fail": "tests red"
  }
}
```

## 9. Handoff

```markdown
# Handoff — <date/session>

## State
- Branch:
- Last commit:
- Working tree:

## Done
- ...

## In progress
- ...

## Next
- ...

## Blocked
- ...

## Evidence
- `<command>` → `<result>`
```

## 10. Failure taxonomy

```text
ENV      — DB/Supabase/network/credential
PRODUCT  — spec mơ hồ, thiếu quyết định
CODE     — logic sai
FLAKY    — test không ổn định
```

Ghi vào task: `BLOCKED-ENV`, `DECISION`, `FLAKY-FIXED`, `FIXED`.
