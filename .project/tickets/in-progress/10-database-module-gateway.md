# 10 — Database module on gateway

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [3](../done/03-auth-drizzle-daos.md)

## Goal

Mount the database module on the gateway, persist project connection refs (opaque), and implement `@thatlad/database` client against those APIs.

## Scope

1. Wire `createDatabaseModule` (or equivalent) into GatewayServer / platform-router
2. Persist `connection_refs` (no plaintext URLs in console tables — secrets via vault in **11**)
3. Implement `@thatlad/database` client (stop throw stubs for mounted routes)

## Out of scope

- Console BYO DB UX (**12**)
- Vault implementation details beyond accepting a ref port (**11**)
- Managed customer Postgres

## Done when

- [x] Database module routes reachable on local gateway
- [x] Connection refs persist across restart
- [x] `@thatlad/database` client works for register/list against gateway

## Verify

- API smoke: register connection ref for a project; list after restart
- `pnpm typecheck` green
