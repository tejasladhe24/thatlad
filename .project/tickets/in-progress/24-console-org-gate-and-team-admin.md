# 24 — Console org gate + Organizations as team admin

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [19](../done/19-console-phase3-ia-nav.md) (IA); session/members baseline [6](../done/06-console-session-auth-gates.md) / [7](../done/07-console-members-ui-and-forms.md)  
**PR:** https://github.com/tejasladhe24/thatlad/pull/27

## Goal

Stop treating Organizations as a “create + list every org” extension. After ConsoleUser sign-in, resolve an **active Organization** for the host; the Organizations rail becomes **team admin for that org** (Members first). Top bar switches orgs; select/create gate is for first-time / explicit create via `+`.

## Coverage (shipped in PR #27)

### Session / org gate

- [x] After auth: if no remembered active org and memberships exist → **Select Organization** (search + list); if zero orgs → **Create Organization** (TanStack Form + Zod)
- [x] Active `organizationId` passed through `SessionGate` → `ConsoleHostProvider` (not better-auth session / not organization plugin)
- [x] Persist active org in **localStorage** keyed by ConsoleUser (`thatlad.console.activeOrganizationId:<userId>`); restore on login; clear on sign-out
- [x] Sole membership auto-resolves when no stored id; create/select sets active and enters shell
- [x] `openOrganizationPicker()` from top-bar `+` re-opens select/create without logout; Cancel returns to shell; Back from create returns to select

### Top bar / chrome

- [x] Center: `thatlad > orgName` (3-col grid; true screen center)
- [x] Org name opens popover: `InputGroup` search + `+`, list `max-height: 200px`; selecting remounts host (`key={organizationId}`)
- [x] Shell `topBarCenter` slot threaded through `AppRouter` / `ShellRoot` / `TopBar`

### Organizations extension

- [x] Primary page is **Members** for the active org (invite / OrgRole / remove); no “All organizations” create/list home
- [x] Sidebar copy points at active org + top-bar switch
- [ ] **Roles** dedicated view (beyond Members role dropdown) — follow-up
- [ ] **Permission groups** schema / APIs / UI — follow-up

### Downstream

- [x] Projects / Modules / Database / Members use `useConsoleHost().organizationId` only (no per-page org `<select>`)
- [x] Projects contributes `page` only (no sidebar)
- [x] [`.project/console-ia.md`](../../console-ia.md) updated for active-org + gate placement
- [x] Tailwind `@source` paths in `packages/ui` fixed so framework utilities scan correctly

## Out of scope (unchanged)

- better-auth **organization** plugin / `activeOrganizationId` on session token (Plane A orgs stay first-party domain + localStorage for now)
- Pixel-clone AgencyOS account settings
- Full SSO / invite-email / default-org-from-email-domain
- Plane B Workspace / User / WorkspaceRole UI
- Real Cloudflare deploy / tickets 21–23 feature UIs

## Done when

- [x] Shell does not load without an active Organization (create/select or restored storage)
- [x] Create + select + top-bar switch set active Organization for host/platform-scoped UI
- [x] Organizations extension is Members for the active org (no primary create/list page)
- [x] Glossary preserved; `console-ia.md` updated
- [x] Top-bar switcher + Projects/Modules/Database/Members org-scoped
- [ ] Roles + permission-groups surfaces (explicit follow-up; not blocking gate/host work)

## Verify

- Sign in with remembered org → shell opens without picker
- Sign in with zero orgs → create → shell scoped to that org
- Top bar: search/select; `+` → select/create; Cancel → shell; Back from create → select
- Projects/Modules/Database/Members: no org dropdown; data for active org only
- `bun run ci` green (PR #27)
