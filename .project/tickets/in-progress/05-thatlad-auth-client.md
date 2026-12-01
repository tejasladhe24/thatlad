# 5 — `@thatlad/auth` client

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [4](../done/04-gateway-members-workspace-routes.md)

## Goal

Implement the typed `@thatlad/auth` package client against the live gateway APIs so callers stop getting “not implemented” throws; align DTOs with gateway responses.

## Scope

1. Implement `packages/auth` client methods for org / project / member / workspace surfaces exposed by the gateway
2. Align types with gateway response shapes
3. Optionally thin or delegate `PlatformClient` where duplication is harmful (keep one clear path for console)

## Out of scope

- Console session / cookies (**6**)
- `@thatlad/database` / deployments clients

## Done when

- [x] `@thatlad/auth` client methods work against local gateway (no throw stubs for implemented routes)
- [x] Package exports usable from apps/console or framework host DI
- [x] `pnpm typecheck` green

## Verify

- Script or small smoke calling client list/create org + list members against gateway
