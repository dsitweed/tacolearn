# Harness

Local, deterministic infrastructure for the tacolearn gates. Adapted from
`taco-beauty/tools/harness` to this repo's layout: one pnpm workspace with
`packages/contracts/`, `backend/`, `frontend/`, and a local Postgres.

## Commands

```bash
tools/harness/doctor.sh            # preflight: tools, local DB URL, ports, env, state
pnpm install                       # one root lockfile
tools/harness/init.sh --with-db    # install + Playwright browser, Postgres, generate, migrate, seed, OpenAPI
tools/harness/verify.sh checks     # source invariants (git grep)
tools/harness/verify.sh unit       # backend typecheck + backend unit + frontend unit
tools/harness/verify.sh backend    # backend e2e on a throwaway Postgres
tools/harness/verify.sh frontend   # Playwright login -> dashboard on the same DB
tools/harness/verify.sh typecheck  # build contracts, then backend + frontend tsc
tools/harness/verify.sh lint       # both ESLint gates
tools/harness/verify.sh full       # checks + typecheck + lint + unit + both e2e + build
tools/harness/worktree.sh create <name>  # isolated worktree + suggested ports
```

State files: `harness/feature_list.json` (task status/evidence) and
`harness/HANDOFF.md` (resume point after compaction).

## Rules

- `DATABASE_URL` must be local and end in `tacolearn_e2e*`. `init.sh`,
  `verify.sh backend` and `db.mjs` refuse anything else. `backend/.env` points
  at Supabase for development; the harness overrides it per run.
- `verify.sh frontend` owns ports 3100/3105 (override with
  `PLAYWRIGHT_FRONTEND_PORT`/`PLAYWRIGHT_BACKEND_PORT`) so Playwright never
  reuses a developer server pointed at Supabase; its webServer never reuses an
  existing process. `init.sh` installs the chromium browser Playwright needs.
- `verify.sh backend` creates `tacolearn_e2e_<timestamp>_<pid>`, migrates and
  seeds it, runs the suite, then drops it. `init.sh` migrates and seeds the base
  `tacolearn_e2e` database only.
- One workspace, one root `pnpm-lock.yaml`. Run `pnpm install` at the root;
  target a package with `pnpm --filter ./apps/backend ...` (same for `apps/frontend`,
  `packages/contracts`). Do not add per-package lockfiles.
- Both apps consume `@tacolearn/contracts` through its built `dist/`. `verify.sh`
  builds contracts once before every non-`checks` mode.
- `backend/src/generated/prisma` is a git-ignored generated artifact and must
  exist before tests; `init.sh` runs `prisma generate`. Nest DTO generation and
  the generated orval client were removed; contracts are the single source.
- `verify.sh checks` covers invariants ESLint cannot express: no committed env
  files, no Prisma in the frontend, no `console.log` outside `main.ts`/`openapi.ts`,
  no generated API-client imports, no focused tests, no remote database in
  harness files.
- `typecheck` and `lint` are part of `full`; both apps must stay green.
- Never run migrations or seeds against the Supabase URL in `backend/.env`.
  Harness runs always override `DATABASE_URL`/`DIRECT_URL`.
