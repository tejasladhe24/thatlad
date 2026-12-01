# 7 — Console Members UI + TanStack Form flows

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [6](./06-console-session-auth-gates.md)

## Goal

Ship Organization Members invite/list/roles UI and migrate org/project create forms off `useState` field wiring to `@tanstack/react-form` + Zod per coding standards.

## Scope

1. Members surface in console organizations extension (list, invite, change OrgRole, remove)
2. Migrate Organization / Project create forms to `@tanstack/react-form` + Zod
3. Use PlatformClient / `@thatlad/auth` — no ad-hoc fetch sprawl

## Out of scope

- Settings contributions (**9**)
- BYO database UI (**12**)

## Done when

- [x] Members CRUD visible and working for an Organization
- [x] Org/project create forms use TanStack Form + Zod (no useState field wiring for submitted fields)
- [x] Glossary: Member / OrgRole only (never User / WorkspaceRole on these screens)

## Verify

- Invite a member; change role; remove; create org/project via new forms
- Follow `.cursor/rules/tanstack-react-form.mdc`
