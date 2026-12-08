#!/usr/bin/env bash
set -euo pipefail

# Isolate a task in its own git worktree. Each worktree needs its own
# `pnpm install` (in backend/ and frontend/) and its own ports.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
BASE="$ROOT/.worktrees"
BASE_BRANCH="${HARNESS_WORKTREE_BASE:-HEAD}"

usage() {
  echo "Usage: $0 create <name> | remove <name> [--force] | list" >&2
  exit 2
}

cmd="${1:-list}"
name="${2:-}"

case "$cmd" in
  list)
    git -C "$ROOT" worktree list
    ;;
  create)
    [[ "$name" =~ ^[A-Za-z0-9._-]+$ ]] || {
      echo "Invalid worktree name: $name" >&2
      exit 2
    }
    dir="$BASE/$name"
    branch="ai/$name"
    [[ ! -e "$dir" ]] || {
      echo "Worktree already exists: $dir" >&2
      exit 1
    }
    if git -C "$ROOT" show-ref --verify --quiet "refs/heads/$branch"; then
      echo "Branch already exists: $branch" >&2
      exit 1
    fi
    mkdir -p "$BASE"
    git -C "$ROOT" worktree add -b "$branch" "$dir" "$BASE_BRANCH"
    offset=$(( $(printf '%s' "$name" | cksum | awk '{print $1}') % 50 ))
    cat <<MESSAGE
Created $dir on $branch.

Next:
  cd $dir
  (cd backend && pnpm install --frozen-lockfile)
  (cd frontend && pnpm install --frozen-lockfile)
  cp <git-ignored .env files the parent uses> (backend/.env, frontend/.env)
  tools/harness/init.sh --with-db

Suggested ports for this worktree:
  export HARNESS_DB_PORT=$((5400 + offset))
  export APP_PORT=$((3100 + offset))          # backend
  # frontend: next dev --port $((3200 + offset))
MESSAGE
    ;;
  remove)
    [[ "$name" =~ ^[A-Za-z0-9._-]+$ ]] || {
      echo "Invalid worktree name: $name" >&2
      exit 2
    }
    dir="$BASE/$name"
    [[ -d "$dir" ]] || {
      echo "No worktree: $dir" >&2
      exit 1
    }
    force="${3:-}"
    if [[ "$force" == "--force" ]]; then
      git -C "$ROOT" worktree remove --force "$dir"
    else
      git -C "$ROOT" worktree remove "$dir"
    fi
    echo "Removed $dir (branch ai/$name is kept; delete it with git branch -D ai/$name)."
    ;;
  *)
    usage
    ;;
esac
