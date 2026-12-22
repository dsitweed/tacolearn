#!/usr/bin/env bash
set -euo pipefail

# One verify entrypoint. Modes stay small so a task can run the seam it touched
# instead of the whole suite.
#
# Green today: checks, typecheck, lint, unit, backend, full.
# `full` is the whole gate: invariant checks, both typecheck/lint gates, unit
# suites, backend e2e on a throwaway Postgres, and the Nest build.
# See harness/feature_list.json.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MODE="${1:-unit}"
DB_URL="${HARNESS_DATABASE_URL:-postgresql://tacolearn:tacolearn123@127.0.0.1:${HARNESS_DB_PORT:-54339}/tacolearn_e2e?schema=public}"

cd "$ROOT"

case "$DB_URL" in
  *localhost*|*127.0.0.1*) ;;
  *) echo "Refusing non-local DATABASE_URL: $DB_URL" >&2; exit 1 ;;
esac

# Both apps consume @tacolearn/contracts through its built dist/. Build before
# typecheck so a contract edit is visible instead of masked by a stale dist/.
ensure_contracts() {
  if [[ "${HARNESS_CONTRACTS_READY:-}" == "1" ]]; then
    return
  fi
  (cd "$ROOT" && pnpm install --frozen-lockfile && pnpm --filter ./packages/contracts run build)
  export HARNESS_CONTRACTS_READY=1
}

prepare_backend_db() {
  BASE_DB_URL="$DB_URL"
  RUN_DB="tacolearn_e2e_$(date +%s)_$$"
  DB_URL="$(node "$ROOT/tools/harness/db.mjs" create "$BASE_DB_URL" "$RUN_DB")"
  cleanup() {
    node "$ROOT/tools/harness/db.mjs" drop "$BASE_DB_URL" "$RUN_DB" >/dev/null 2>&1 || true
  }
  trap cleanup EXIT INT TERM
  export DATABASE_URL="$DB_URL" DIRECT_URL="$DB_URL" NODE_ENV=test
  # E2E boots AppModule, whose ConfigService validates every required key.
  # CI has no .env, so pin safe throwaway values here (process.env wins).
  export JWT_SECRET=harness-access-secret
  export JWT_REFRESH_SECRET=harness-refresh-secret
  export GOOGLE_CLIENT_ID=harness-google-client-id
  export GOOGLE_CLIENT_SECRET=harness-google-client-secret
  export CLOUDFLARE_R2_ACCOUNT_ID=harness-account-id
  export CLOUDFLARE_R2_ACCESS_KEY_ID=harness-access-key-id
  export CLOUDFLARE_R2_SECRET_ACCESS_KEY=harness-secret-access-key
  export CLOUDFLARE_R2_PRIVATE_BUCKET_NAME=tacolearn-private
  export CLOUDFLARE_R2_PUBLIC_BUCKET_NAME=tacolearn-public
  export CLOUDFLARE_R2_PUBLIC_DOMAIN=https://cdn.harness.invalid
  export AUTH_EXPOSE_DEV_TOKENS=false
  # Each run owns a fresh database, so isolated/write suites start from seed.
  (cd "$ROOT" && pnpm --filter ./apps/backend exec prisma migrate deploy)
  (cd "$ROOT" && pnpm --filter ./apps/backend exec prisma db seed)
}

if [[ "$MODE" != "checks" ]]; then
  ensure_contracts
fi

case "$MODE" in
  checks)
    "$ROOT/tools/harness/checks.sh"
    ;;
  unit)
    (cd "$ROOT" && pnpm --filter ./apps/backend run typecheck)
    (cd "$ROOT" && pnpm --filter ./apps/backend exec jest --ci --runInBand)
    (cd "$ROOT" && pnpm --filter ./apps/frontend exec jest --ci --runInBand)
    ;;
  typecheck)
    (cd "$ROOT" && pnpm --filter ./apps/backend run typecheck)
    (cd "$ROOT" && pnpm --filter ./apps/frontend run typecheck)
    ;;
  lint)
    (cd "$ROOT" && pnpm --filter ./apps/backend run lint:check)
    (cd "$ROOT" && pnpm --filter ./apps/frontend run lint:check)
    ;;
  backend)
    prepare_backend_db
    (cd "$ROOT" && pnpm --filter ./apps/backend run test:e2e)
    ;;
  frontend)
    prepare_backend_db
    # Dedicated ports keep the gate off the developer's 3000/3005 servers and
    # off any stale process from an earlier run.
    export PLAYWRIGHT_FRONTEND_PORT="${PLAYWRIGHT_FRONTEND_PORT:-3100}"
    export PLAYWRIGHT_BACKEND_PORT="${PLAYWRIGHT_BACKEND_PORT:-3105}"
    (cd "$ROOT" && pnpm --filter ./apps/frontend run test:e2e)
    ;;
  full)
    "$0" checks
    "$0" typecheck
    "$0" lint
    "$0" unit
    "$0" backend
    "$0" frontend
    (cd "$ROOT" && pnpm --filter ./apps/backend run build)
    ;;
  *)
    echo "Usage: $0 [checks|unit|typecheck|lint|backend|frontend|full]" >&2
    echo "  unit: backend typecheck + backend unit + frontend unit" >&2
    echo "  backend: backend e2e on a throwaway Postgres" >&2
    echo "  frontend: Playwright login -> dashboard on the same throwaway DB" >&2
    exit 2
    ;;
esac
