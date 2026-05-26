# Pennystocktrader

Greenfield TypeScript monorepo scaffold for a penny-stock paper trading app. The current milestone covers the backend foundation plus the first market-data and paper-trading simulation backbone: seeded exchange-listed symbols, delayed quote snapshot persistence, regular-hours session logic, and market-order pricing rules.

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
- `GET /api/v1/demo/overview` (wallet/demo state plus supported market-data universe summary)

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
- wire the worker to Redis-backed jobs and alert evaluation
- extend the market-data adapter from seeded/mock delayed quotes to live provider credentials
- connect the simulation pricing service to order placement flows and richer API endpoints

## Market-data backbone notes

- `packages/db/src/market-data` contains the provider boundary, initial 60-symbol universe, delayed quote persistence helpers, and Intrinio delayed-SIP adapter.
- `pnpm market-data:sync` refreshes the initial universe using either the seeded delayed provider (`MARKET_DATA_PROVIDER=seed-delayed-sip`) or Intrinio (`MARKET_DATA_PROVIDER=intrinio-delayed-sip` with `INTRINIO_API_KEY`).
- `packages/domain/src/market-hours.ts` handles regular U.S. market session timing for weekdays only. Exchange holidays remain a follow-up.
- `packages/domain/src/simulation.ts` prices simulated market orders from bid/ask/last with slippage, stale-quote checks, invalid-spread rejection, halt rejection, and queued-for-open behavior.
