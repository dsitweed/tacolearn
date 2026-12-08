#!/usr/bin/env bash
set -euo pipefail

# Boots the deterministic local harness. Never points at a remote database:
# the e2e suite writes, so a production URL must fail closed.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WITH_DB=0
[[ "${1:-}" == "--with-db" ]] && WITH_DB=1

DB_URL="${HARNESS_DATABASE_URL:-postgresql://tacolearn:tacolearn123@127.0.0.1:${HARNESS_DB_PORT:-54339}/tacolearn_e2e?schema=public}"
case "$DB_URL" in
  *localhost*|*127.0.0.1*) ;;
  *)
    echo "Refusing non-local DATABASE_URL: $DB_URL" >&2
    echo "Set HARNESS_DATABASE_URL to the throwaway Postgres from tools/e2e/docker-compose.yml." >&2
    exit 1
    ;;
esac

if [[ "$WITH_DB" == "1" ]]; then
  docker compose -f "$ROOT/tools/e2e/docker-compose.yml" up -d
  for _ in {1..30}; do
    if docker compose -f "$ROOT/tools/e2e/docker-compose.yml" exec -T postgres \
      pg_isready -U tacolearn -d tacolearn_e2e >/dev/null 2>&1; then
      break
    fi
    sleep 1
  done
fi

# Three packages, three lockfiles: install from each directory, never from root.
(cd "$ROOT/packages/contracts" && pnpm install --frozen-lockfile)
(cd "$ROOT/packages/contracts" && pnpm run build)
(cd "$ROOT/backend" && pnpm install --frozen-lockfile)
(cd "$ROOT/frontend" && pnpm install --frozen-lockfile)
(cd "$ROOT/frontend" && pnpm exec playwright install chromium)

export DATABASE_URL="$DB_URL"
export DIRECT_URL="$DB_URL"
export NODE_ENV=test

# Prisma client is a generated artifact, absent on a clean clone.
(cd "$ROOT/backend" && pnpm exec prisma generate)
node "$ROOT/tools/harness/db.mjs" ensure "$DB_URL"
(cd "$ROOT/backend" && pnpm exec prisma migrate deploy)
(cd "$ROOT/backend" && pnpm exec prisma db seed)
# Regenerate the tracked OpenAPI document from the contracts the app validates
# against, so a schema drift shows up as a diff instead of a stale doc. Boot
# validates every env key, and CI has no .env: pin throwaway values here.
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
(cd "$ROOT/backend" && pnpm run openapi:generate)

echo "Harness ready: $DB_URL"
