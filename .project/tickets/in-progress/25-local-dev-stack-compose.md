# 25 — Local dev stack (Compose + `stack:*` scripts)

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [2](../done/02-platform-postgres-migrate.md) (Postgres migrate path)

## Goal

Expand local Docker Compose beyond Postgres into a **base platform stack** that matches what `modules/*` will need (cache, S3-compatible object storage, etc.), rename root `db:*` scripts to `stack:*`, and make `stack:up` wait for Postgres health then **apply platform migrations** automatically.

## Scope

1. **Compose services** (local-only; document ports + credentials in `.env.example` / README):
   - Keep existing **Postgres** (`pgvector`) + init scripts under `infra/postgres/`
   - Add **Redis** (cache / queues / short-lived session helpers for future modules)
   - Add **RustFS** (`rustfs/rustfs`, S3-compatible MinIO drop-in) for `modules/storage`, `modules/drives`, and console Storage UI dogfood
   - Named volumes + healthchecks for every service `stack:up` waits on
   - Wire a default RustFS bucket via init container (`rustfs-init`)

2. **Root scripts** in [`package.json`](../../../package.json) — rename surface from DB-only to full stack:

   | Remove / replace | Add                                                                                                                              |
   | ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
   | `db:up`          | `stack:up` — `docker compose up -d`, wait until Postgres (and other required services) are healthy, then run platform migrations |
   | `db:down`        | `stack:down` — `docker compose down`                                                                                             |
   | `db:migrate`     | `stack:migrate` — same as today’s `@thatlad/platform-db` migrate                                                                 |
   | `db:generate`    | `stack:generate` — drizzle generate                                                                                              |
   | `db:seed`        | `stack:seed` — console user seed                                                                                                 |
   - Update README / `.env.example` comments that still say `pnpm db:*`
   - Do **not** leave permanent `db:*` aliases unless needed for one transition note in the ticket PR body

3. **`stack:up` migration gate:**
   - After Compose reports Postgres healthy, run `stack:migrate` (console + app-auth) so a fresh machine is schema-ready without a second command
   - Fail the script (non-zero) if migrate fails; do not silently continue
   - Document that migrate needs `.env.local` (or exported) `CONSOLE_DATABASE_URL` / `APP_AUTH_DATABASE_URL`

4. **Env / docs:**
   - `.env.example`: Redis URL, S3/RustFS endpoint / access key / secret / bucket placeholders
   - Short “Local stack” section in root README (ports table: Postgres, Redis, RustFS API + console)

## Out of scope

- Production/Neon Redis or R2 provisioning
- Replacing the file vault stub with a secrets manager container
- Implementing `modules/storage` / `modules/drives` server logic (console Storage UI remains ticket **23**)
- Observability collectors / OTEL sidecars (later ticket)
- Changing CI to boot the full stack (keep CI DB-less unless already required)

## Module → service map (why these containers)

| Module area                                      | Local service                                              |
| ------------------------------------------------ | ---------------------------------------------------------- |
| auth / database / platform-db / deployments data | Postgres (existing)                                        |
| future cache, rate limits, workflow/job backends | Redis                                                      |
| storage / drives / console Storage               | RustFS (S3 API)                                            |
| vault                                            | Keep file stub for now (**11**); no new container required |

## Done when

- [x] `docker compose` defines Postgres + Redis + RustFS with healthchecks and volumes
- [x] Root scripts are `stack:up|down|migrate|generate|seed` (no `db:*` remaining in `package.json`)
- [x] `pnpm stack:up` brings containers up, waits for Postgres healthy, applies platform migrations successfully against a fresh volume (or documents reset steps)
- [x] `.env.example` + README document URLs/ports for all stack services
- [x] `bun run ci` green

## Coverage (what landed)

| Area             | Implementation                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Postgres         | Existing `pgvector/pgvector:pg16` + `infra/postgres/init`; health via `pg_isready`                                              |
| Redis            | `redis:7-alpine` on `6379`; volume `thatlad_redis_data`; `REDIS_URL` in `.env.example`                                          |
| Object storage   | `rustfs/rustfs:latest` (MinIO Hub/Quay images are not public); API `9000`, console `9001`; credentials `thatlad` / `thatladdev` |
| Bucket bootstrap | One-shot `rustfs-init` (`amazon/aws-cli`) creates/lists `s3://thatlad` after RustFS is healthy                                  |
| Healthgates      | RustFS: `GET /health/ready` + console `/rustfs/console/health` via `curl` (image has no `bash`)                                 |
| Scripts          | `scripts/stack-up.sh` → `compose up -d --wait` then `stack:migrate`; `package.json` `stack:*` only (no `db:*`)                  |
| Docs             | Root README Local stack ports table; `packages/platform-db/README.md` + `.env.example` `S3_*` / `REDIS_URL`                     |

## Verify

- [x] `pnpm stack:up` → Compose healthy; migrate applies (`CONSOLE_DATABASE_URL` / `APP_AUTH_DATABASE_URL` from `.env.local`)
- [x] Redis: `docker exec thatlad-redis redis-cli ping` → `PONG`
- [x] RustFS: `aws --endpoint-url http://rustfs:9000 s3 ls` lists `thatlad`; host `curl` `/health/ready` → `ready: true`
- [x] No stale `db:*` script names in `package.json` / README / `.env.example`
- [x] `bun run ci` green
