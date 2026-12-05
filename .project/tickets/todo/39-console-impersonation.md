# 39 — Console impersonation

**Status:** todo  
**Phase:** 3  
**Depends on:** [38](../in-progress/38-console-org-role-rbac.md) (OrgRole admin + Super admin)

## Goal

Let Organization **admin** and platform **Super admin** impersonate another ConsoleUser (or Member context) per the Plane A glossary — without shipping a half-baked “view as” stub.

## Scope

1. Admin: impersonate anyone in that Organization
2. Super admin: impersonate anyone across all thatlad Organizations
3. Clear audit/session affordances so the actor knows they are impersonating
4. End impersonation returns to the real ConsoleUser session

## Out of scope

- Plane B User impersonation inside Project apps
- Changing OrgRole / Super admin model from [38](../in-progress/38-console-org-role-rbac.md)

## Done when

- [ ] Admin can start/stop impersonation within their org
- [ ] Super admin can impersonate across orgs
- [ ] Non-admin Members cannot impersonate
- [ ] Live UI QA; product copy only

## Verify

- Impersonation session is distinguishable in the console chrome
- Ending impersonation restores the original Super admin / admin session
