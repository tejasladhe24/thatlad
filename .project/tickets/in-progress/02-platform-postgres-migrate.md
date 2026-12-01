# 2 — Platform Postgres migrate

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [1](./01-project-tickets-and-docs-index.md)

## Goal

Run real Drizzle migrations for platform auth DBs (`thatlad_console` / `thatlad_app_auth`) from `@thatlad/platform-db` against Docker Compose Postgres so persistence has a store.

## Scope

1. Complete / align schema in `packages/platform-db` for Plane A (+ Plane B auth tables as needed for later tickets)
2. Migration scripts + documented `pnpm` / compose workflow
3. Confirm empty DBs from `infra/postgres/init` accept migrations locally

## Out of scope

- Swapping Memory DAOs (**3**)
- Neon / hosted cloud DB provisioning

## Done when

- [x] Migrations apply cleanly on fresh `docker compose up`
- [x] Schema matches Organization / Member / Project / Workspace ports used by auth module
- [x] Docs: how to migrate locally

## Verify

- `docker compose up -d` then migrate; `\dt` shows expected tables in both DBs
