# 4 — Gateway Members + Workspace routes

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [3](./03-auth-drizzle-daos.md)

## Goal

Expose Members and Workspace APIs already present on AuthController through `framework` platform-router / gateway so Plane A members and Plane B workspace CRUD are reachable over HTTP.

## Scope

1. Extend `framework/src/gateway/platform-router.ts` (and related) for org members + workspace routes
2. Map errors/status consistently with existing org/project routes
3. Zod (or existing) validation at the HTTP boundary

## Out of scope

- Console Members UI (**7**)
- Product app Workspace UX beyond API

## Done when

- [x] HTTP routes for list/invite/update/remove Members (OrgRole)
- [x] HTTP routes for Workspace CRUD + WorkspaceRole as already modeled on AuthController
- [x] Glossary respected in path/DTO naming (Member vs User; Organization vs Workspace)

## Verify

- curl/fetch against local gateway for member + workspace happy paths
- Unauthorized / missing org cases return mapped errors
