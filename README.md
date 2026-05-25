# Pennystocktrader

Greenfield TypeScript monorepo scaffold for a penny-stock paper trading app. This milestone focuses on local developer ergonomics and the backend foundation: data model, seedable demo state, API bootstrap, and CI validation.

## Workspace layout

- `apps/web` — placeholder web app scaffold for the future trading dashboard
- `apps/api` — Fastify API with versioned routes and demo overview endpoints
- `apps/worker` — background worker scaffold for alerts and automation processing
- `packages/domain` — wallet and trading domain utilities
- `packages/db` — Prisma schema, migration, Prisma client, and demo seed logic
- `packages/contracts` — shared API contracts and DTO schemas
- `packages/config` — shared TypeScript, lint, prettier, and runtime env helpers
- `packages/test-kit` — shared demo fixtures and test constants

## Prerequisites

- Node.js 22+
- pnpm 10+
- Docker with Compose

## Local development

1. Install pnpm if needed:
   ```bash
   npm install -g pnpm@10.22.0
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Copy environment values:
   ```bash
   cp .env.example .env
   ```
4. Start Postgres and Redis:
   ```bash
   pnpm dev:infra
   ```
5. Apply the initial migration and load demo data:
   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```
6. Run the API locally:
   ```bash
   pnpm dev
   ```

The API and database scripts automatically load values from the repository root `.env` file.

The API listens on `http://localhost:3000` and exposes:

- `GET /api/v1/health`
- `GET /api/v1/demo/overview`

## Common commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm setup:local
pnpm dev:down
```

## Demo seed contents

The seed creates:

- demo user `demo@pennystocktrader.local`
- one simulated wallet with a `$1,000` starting balance
- one filled demo order and execution
- one active holding
- watchlist items, alerts, automation rules, quote snapshots, and news items

## CI baseline

GitHub Actions runs install, lint, typecheck, and tests on every push and pull request.

## What remains after this milestone

- build the actual web UI in `apps/web`
- implement authentication and multi-user flows
- add live/polled market data ingestion
- wire the worker to Redis-backed jobs and alert evaluation
- add order simulation, pricing logic, and richer API endpoints
