# 24 — Console org gate + Organizations as team admin

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [19](../done/19-console-phase3-ia-nav.md) (IA); session/members baseline [6](../done/06-console-session-auth-gates.md) / [7](../done/07-console-members-ui-and-forms.md)

## Goal

Stop treating Organizations as a “create + list every org” extension. After ConsoleUser sign-in, **create or select an active Organization** in the session gate (before the shell). The Organizations rail surface becomes **team admin for the active org**: Members, OrgRoles, and permission groups.

Reference (AgencyOS / `agentos`, not a pixel clone):

- Auth gate → session; org create / switch updates **active `orgId`** on the session (`createOrganization` / `switchOrganization` in `packages/core/src/shell/lib/auth/auth-api.ts`)
- Account / org admin UI: memberships + switch/create (`account-organization-section.tsx`), **Members** (`account-members-section.tsx`), fixed org roles (`155`), **permission groups** (`157` / `account-permission-groups-section.tsx`)
- Prefer every authenticated user ending with an active Organization (AgencyOS `150` default-org / invite path) rather than an empty shell with per-page org dropdowns

## Scope

1. **Session / org gate** ([`apps/console/src/auth/session-gate.tsx`](../../../apps/console/src/auth/session-gate.tsx) and siblings under `apps/console/src/auth/`):
   - After session is present, if no active Organization → full-page **select existing membership** or **create Organization** (TanStack Form + Zod)
   - Persist active Organization on the session (or host context + gateway) so the shell and platform calls share one org — not per-page `<select>` defaults
   - Creating an org makes the creator an owner/admin Member and sets it active; selecting switches active org
   - Optional chrome affordance later to switch org without leaving the shell (can reuse the same APIs); gate pages are the minimum

2. **Gateway / auth wiring** (as needed for active org):
   - Switch-active-org (and ensure create returns/sets active org) analogous to AgencyOS `POST /orgs` + `POST /orgs/switch`
   - Session or host payload exposes `organizationId` (+ role) to `ConsoleHostProvider` / PlatformClient

3. **Organizations extension** (`apps/console/extensions/organizations/`):
   - Remove “All organizations” create/list as the primary page
   - Default surface: **Members** for the **active** Organization (invite / OrgRole / remove — keep glossary)
   - Add **Roles** view: document/edit assignment of fixed OrgRoles (`owner` | `admin` | `developer` today; do not invent Plane B WorkspaceRole here)
   - Add **Permission groups** view: org-scoped named groups assignable to Members (schema + APIs if missing; UI can start CRUD/stubbed catalog and resolve later — mirror AgencyOS 157 intent, keep Plane A naming)
   - Sidebar: Members / Roles / Permission groups (not “All organizations”)

4. **Downstream cleanup (minimal):**
   - Projects / Modules / Database / Members stop inventing a local org picker when host already has active org (use active org; keep picker only if multi-org switch is not yet in chrome)
   - Update [`.project/console-ia.md`](../../console-ia.md): Organizations = team admin for active org; create/select lives in session gate

## Out of scope

- Pixel-clone AgencyOS account settings chrome
- Full AgencyOS SSO / invite-email / default-org-from-email-domain (document follow-ups; optional thin default-org-on-first-login if cheap)
- Plane B Workspace / User / WorkspaceRole UI
- Real Cloudflare deploy / tickets 21–23 feature UIs

## Done when

- [x] Authenticated ConsoleUser without an active Organization sees create/select pages from the session gate — shell does not load until an org is active
- [x] Create + select set active Organization for subsequent platform calls
- [x] Organizations extension is Members for the active org (no primary “create org list” page); Roles / permission-groups views still follow-up
- [x] Glossary preserved (Organization / Member / OrgRole; no “tenant” / Workspace misuse)
- [x] `console-ia.md` updated; live UI QA in the PR
- [x] Top-bar org combobox switches active org (remounts host with new `organizationId`); Projects/Modules/Database/Members use host org only

## Verify

- Sign in with zero orgs → create org → land in shell scoped to that org
- Sign in with multiple memberships → select org → Organizations Members lists that org’s Members
- Top bar: search/select Organization; Projects has no org dropdown
- `bun run ci` green before PR
