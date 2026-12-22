FROM node:20-alpine

WORKDIR /app

RUN corepack enable

# Workspace configuration + every package manifest the lockfile references.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/backend/package.json ./apps/backend/
COPY apps/frontend/package.json ./apps/frontend/
COPY packages/contracts/package.json ./packages/contracts/

RUN pnpm install --frozen-lockfile

COPY packages/contracts ./packages/contracts
COPY apps/backend ./apps/backend

# Contracts expose their built dist/, and Prisma client is a generated artifact.
RUN pnpm --filter ./packages/contracts run build \
  && pnpm --filter ./apps/backend exec prisma generate

WORKDIR /app/apps/backend

CMD ["pnpm", "run", "start:dev"]
