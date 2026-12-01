# 3 — Auth Drizzle DAOs

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [2](./02-platform-postgres-migrate.md)

## Goal

Replace in-memory Organization / Project / Workspace (and related) DAOs in `modules/auth/server` with Drizzle DAOs implementing the existing ports; wire concretes only in the composition root.

## Scope

1. Drizzle DAO implementations for existing auth repository ports
2. Update `modules/auth/server` composition to inject DB-backed DAOs
3. Keep Controller → Manager → Service contracts unchanged
4. Org/Project CRUD via gateway survives process restart

## Out of scope

- New gateway routes (**4**)
- better-auth session (**6**)

## Done when

- [x] Memory* DAOs no longer used in default composition
- [x] Create org → restart gateway → org still listed
- [x] Layering + DI rules honored; files ≤ 500 lines

## Verify

- Console create Organization/Project; restart gateway; data persists
- `pnpm typecheck` green
