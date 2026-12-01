# 6 — Console session / auth gates

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [5](./05-thatlad-auth-client.md)

## Goal

Replace hardcoded `consoleUserId="user_console_demo"` with a real better-auth Plane A ConsoleUser session and gate shell / console routes for unauthenticated users.

## Scope

1. better-auth (or platform auth module) session for console Plane A
2. Drop demo user id from `apps/console/src/main.tsx` (and related)
3. Shell/route auth gates: unauthenticated → login; authenticated → console
4. Wire session identity into PlatformClient / host DI

## Out of scope

- Members invite UI polish (**7**)
- Public marketing auth for portfolio/blog
- Plane B end-user login UX in product apps

## Done when

- [x] No hardcoded demo console user in default boot path
- [x] Unauthenticated deep links redirect to login
- [x] Authenticated session supplies ConsoleUser id to API calls

## Verify

- Sign in locally; org list uses session user; sign out blocks console routes
