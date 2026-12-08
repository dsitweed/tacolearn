#!/usr/bin/env bash
set -euo pipefail

# Source-level invariants that ESLint and the type checker do not cover.
# Every check here must be green on the current tree; debt that is not green
# yet lives in harness/feature_list.json, not in this gate.
#
# `git grep --untracked` is used deliberately: the gate covers the working tree
# (tracked + new files), needs no extra dependency, and its pathspec exclusions
# are portable.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

fail=0
check() {
  local name=$1
  shift
  local matches
  matches="$("$@" || true)"
  if [[ -n "$matches" ]]; then
    printf 'fail %s\n%s\n' "$name" "$matches"
    fail=1
  else
    printf 'ok   %s\n' "$name"
  fi
}

# Secrets never enter history: both apps load .env from disk only.
check "no committed env files" \
  git ls-files -- 'backend/.env' 'frontend/.env'

# The browser app talks to the API over HTTP, never to the database client.
check "frontend prisma imports" \
  git grep --untracked -n -E '(@prisma|generated/prisma)' -- frontend/src \
  ':!frontend/src/generated/**'

# Runtime logging goes through the Nest logger; main.ts prints boot URLs.
check "backend console.log outside main.ts" \
  git grep --untracked -n -E 'console\.log' -- backend/src \
  ':!backend/src/generated/**' ':!backend/src/main.ts' ':!backend/src/openapi.ts'

# The generated orval client is gone: contracts are hand-written in
# packages/contracts and imported directly by both apps.
check "generated API client imports" \
  git grep --untracked -n -E '(generated/api|\.\.?/src/generated/api)' -- frontend/src backend/src \
  ':!**/generated/**'

# A focused test silently shortens the gate.
check "focused tests" \
  git grep --untracked -n -E '(describe|it|test)\.only\(' -- backend/src backend/test \
  frontend/src ':!**/generated/**'

# The harness only ever talks to the local throwaway Postgres.
check "remote database in harness" \
  git grep --untracked -n -E 'supabase\.co' -- tools/harness tools/e2e

exit "$fail"
