#!/usr/bin/env bash
set -euo pipefail

# Preflight for the local gate. Reports every missing prerequisite instead of
# failing on the first one, so a broken machine can be fixed in one pass.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DB_URL="${HARNESS_DATABASE_URL:-postgresql://tacolearn:tacolearn123@127.0.0.1:${HARNESS_DB_PORT:-54339}/tacolearn_e2e?schema=public}"
FAILED=0

ok() { printf 'ok   %s\n' "$1"; }
warn() { printf 'warn %s\n' "$1"; }
fail() { printf 'fail %s\n' "$1"; FAILED=1; }

need() {
  if command -v "$1" >/dev/null 2>&1; then
    ok "$1 $("$1" --version 2>/dev/null | head -1)"
  else
    fail "missing $1"
  fi
}

need node
need pnpm

if [[ -z "${CI:-}" ]]; then
  need docker
  if ! docker compose version >/dev/null 2>&1; then
    fail "docker compose plugin is not available"
  fi
fi

DB_HOST="$(node -e 'try { console.log(new URL(process.argv[1]).hostname) } catch { console.log("") }' "$DB_URL")"
DB_NAME="$(node -e 'try { console.log(new URL(process.argv[1]).pathname.replace(/^\//, "")) } catch { console.log("") }' "$DB_URL")"
case "$DB_HOST" in
  localhost|127.0.0.1|::1) ok "local database host" ;;
  *) fail "DATABASE_URL is not local: $DB_HOST" ;;
esac
case "$DB_NAME" in
  tacolearn_e2e*) ok "harness database name ($DB_NAME)" ;;
  *) fail "DATABASE_URL must name a tacolearn_e2e database: $DB_NAME" ;;
esac

if [[ -f "$ROOT/pnpm-lock.yaml" && -d "$ROOT/node_modules/.pnpm" ]]; then
  ok "workspace dependencies"
else
  fail "workspace dependencies are missing (run pnpm install)"
fi
for app in packages/contracts apps/backend apps/frontend; do
  if [[ -d "$ROOT/$app/node_modules" ]]; then
    ok "$app node_modules"
  else
    fail "$app node_modules is missing (run pnpm install at the repo root)"
  fi
done
for app in apps/backend apps/frontend; do
  if [[ -f "$ROOT/$app/.env" ]]; then
    ok "$app .env present"
  else
    warn "$app/.env is absent; ConfigModule/env validation will fail at boot"
  fi
done

if [[ -f "$ROOT/packages/contracts/dist/index.d.ts" ]]; then
  ok "built contracts dist"
else
  fail "contracts dist is missing (run tools/harness/init.sh)"
fi

if [[ -f "$ROOT/apps/backend/src/generated/prisma/client.ts" ]]; then
  ok "generated Prisma client"
else
  fail "generated Prisma client is missing (run tools/harness/init.sh)"
fi

if [[ -x "$ROOT/apps/frontend/node_modules/.bin/playwright" ]]; then
  ok "frontend Playwright"
  if (cd "$ROOT/apps/frontend" && node -e 'const { chromium } = require("@playwright/test"); process.exit(require("node:fs").existsSync(chromium.executablePath()) ? 0 : 1)'); then
    ok "Playwright chromium browser"
  else
    fail "Playwright chromium browser is missing (run tools/harness/init.sh)"
  fi
else
  fail "frontend Playwright is missing (run tools/harness/init.sh)"
fi

for port in "${PLAYWRIGHT_FRONTEND_PORT:-3100}" "${PLAYWRIGHT_BACKEND_PORT:-3105}"; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    warn "port $port is in use (local dev server?)"
  else
    ok "port $port is free"
  fi
done
if lsof -nP -iTCP:"${HARNESS_DB_PORT:-54339}" -sTCP:LISTEN >/dev/null 2>&1; then
  warn "port ${HARNESS_DB_PORT:-54339} is in use; reusing it or set HARNESS_DB_PORT"
else
  ok "port ${HARNESS_DB_PORT:-54339} is free"
fi

for state in harness/feature_list.json harness/HANDOFF.md AGENTS.md; do
  if [[ -f "$ROOT/$state" ]]; then
    ok "$state"
  else
    fail "missing $state"
  fi
done

if [[ "$FAILED" == "1" ]]; then
  echo
  echo "Fix the failures above, then run: tools/harness/init.sh --with-db" >&2
  exit 1
fi

echo
echo "Harness preflight passed. Next: tools/harness/init.sh --with-db"
