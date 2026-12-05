# Tickets

Work items live in status folders. **Do them in numeric order** (filename prefix).

| Status          | Folder         |
| --------------- | -------------- |
| Backlog / ready | `todo/`        |
| Active          | `in-progress/` |
| Blocked         | `blocked/`     |
| Canceled        | `canceled/`    |
| Finished        | `done/`        |

**Linear is disabled for this project.** Do not create or sync thatlad work in Linear. See `.cursor/rules/project-tickets.mdc`. To stop Linear MCP tools loading in this workspace: Cursor → Customize → MCPs → disable **Linear** (leaves it available in other projects).

**Git / PRs:** open ticket branches as `feat|fix|chore/<n>-slug` into **`dev`** (squash one ticket; stack + rebase-merge to batch). Promote with `DEPLOYMENT dev->main: …` only when asked. Full rules: [`.agents/skills/thatlad-git-workflow/SKILL.md`](../../.agents/skills/thatlad-git-workflow/SKILL.md).

### Agent status rules

1. When implementation **starts**, move the ticket `todo/` → `in-progress/` and set `**Status:** in-progress`.
2. When implementation **finishes**, leave the ticket in `in-progress/`. **Do not** move it to `done/`.
3. Only the **ticket reconciliation** process moves tickets into `done/` (and updates `**Status:** done`).
4. When work **cannot proceed**, move to `blocked/` and set `**Status:** blocked`; cite the blocker in the ticket body.
5. When a ticket **will not be done**, move to `canceled/` and set `**Status:** canceled` with a one-line reason. Agents must not implement canceled tickets.
6. To unblock: move `blocked/` → `todo/` (or `in-progress/` if starting immediately) and update status.

Agents must never promote tickets to `done/` themselves.

## Order (1 → 42) — Phase 2 done; Phase 3 console IA/UI + Cloud links + git hosting + vault + RBAC; Phase 4 docs

Phase 0 (workspace foundation) and Phase 1 (framework shell + console POC) already shipped. Phase 2 tickets **1**–**18** are in `done/`. Phase 3 starts at **19** (console surfaces before real deploy).

### Phase 2 (done) — 1 → 18

1. Project tickets + docs index
2. Platform Postgres migrate (`@thatlad/platform-db`)
3. Auth Drizzle DAOs (replace memory)
4. Gateway Members + Workspace routes
5. `@thatlad/auth` client against live gateway
6. Console session / auth gates (better-auth Plane A)
7. Console Members UI + TanStack Form org/project flows
8. Shell right-sheet triggers
9. Settings contributions (`ui/settings.tsx`)
10. Database module on gateway + `@thatlad/database` client
11. Vault stub for connection secrets
12. Console BYO-database UX
13. Extension contribution modules (drop file-path slots)
14. Migrate console extensions to contribute API
15. Shell behavior contributions (commands / actions)
16. Extension contribution cleanup (meta flags + api/handler)
17. Feature-defined contribution points
18. Framework ThemeProvider (shared app theming)

### Phase 3 — console IA/UI → Cloud links → git hosting → vault backends → real deploy

Console primary surfaces and rail order: [../console-ia.md](../console-ia.md).

**Done in Phase 3 so far:** **19**–**22**, **24**, **25** (local stack), **31**.

<!-- prettier-ignore -->
23. Console Storage UI
29. Console Environments extension (create env + git branch mapping for Deployments / Vault)

### Git hosting (repos / branches — not Cloud links)

Git hosts are **not** covered by Cloud link providers. Organization **Git hosting link** (first provider: **GitHub**) backs Environments branch pickers and later Deployments. GitLab / other hosts are follow-on.

<!-- prettier-ignore -->
37. Console Git hosting links (Organization; GitHub first) + Project↔repo bind — `todo/37-console-github-git-hosting.md`

### Console RBAC

<!-- prettier-ignore -->
38. Console OrgRole RBAC (`member`|`admin`) + Super admin — `in-progress/38-console-org-role-rbac.md`
39. Console impersonation (admin / Super admin) — `todo/39-console-impersonation.md`
40. Console permission groups (multi-assign + UI/API gates; AgentOS-shaped) — `in-progress/40-console-permission-groups.md`
41. Console errors via toast API (replace inline banners) — `todo/41-console-toast-errors.md`
42. Console extensions: drop view stores; use Shell router for multi-page nav — `todo/42-console-extension-router-nav.md`

### Cloud link + vault backends

Customer-owned cloud via Organization **Cloud link** (first provider: **Cloudflare**). Product vault backends: Cloudflare / AWS SM / GCP SM only — driven by the Project’s bound Cloud link. **No** file or HashiCorp product backends. Stack migrate across Cloud links is deferred (no ticket).

<!-- prettier-ignore -->
34. Console Cloud links (Organization; Cloudflare first) — `todo/34-console-cloud-links.md`
35. Project create binds Cloud link (1:1) — `todo/35-project-bind-cloud-link.md`
36. Remove file-based vault completely — `todo/36-remove-file-vault.md`
26. Vault Cloudflare secrets backend — **blocked** on **34**/**35** — `blocked/26-…`
27. Vault AWS Secrets Manager backend — **blocked** on **34** (prefer after **26**) — `blocked/27-…`
28. Vault GCP Secret Manager backend — **blocked** on **34** (prefer after **26**) — `blocked/28-…`

**Canceled:** [25](./canceled/25-vault-file-secret-backend.md) implement file backend (superseded by **36**); [30](./canceled/30-vault-hashicorp-vault-backend.md) HashiCorp Vault backend.

> **Numbering note:** Local stack is `done/25-local-dev-stack-compose.md` (distinct from canceled vault-file **25**). Prefer unique prefixes when reconciling branches.

### Phase 4 — docs

<!-- prettier-ignore -->
32. Framework docs app (`apps/docs`) — thatlad-as-framework documentation site
33. Project docs view (`/docs`) — Mintlify-like docs UI inside a Project app

**Dependencies:** Phase 2: `1` → `2` → `3` → `4` → `5` → `6` → `7`; `8`/`9` parallel after shell; `10` → `11` → `12`; extension track `13` → `14` then `15`/`16`/`17`; `18` independent. Phase 3: `19` → `20`; `21`/`22`/`23` after `19` (can parallel); **`24` after `19`** (prefer before or with `20`). **Local stack `25`** after **`2`**. **`29` after `19`**. **`31` after `22`**. Git hosting: **`37` after `29`** (GitHub first; parallel to Cloud link track). RBAC: **`38` after `7`/`24`**; **`39` after `38`**; **`40` after `38`** (permission groups; can parallel **39**); **`41` after `40`** (toast errors); **`42` after `40`** (router nav / no view stores; can parallel **41**). Cloud link: **`34` → `35`**; then unblock **`26`** then **`27`/`28`**; **`36`** after **`34`** (prefer after **`26`** so a replacement path exists). Phase 4: **`32`** then prefer **`33`**. Real Cloudflare adapter / `thatlad build` stays **after** this UI track. Extensions stay in-app folders — not publishable packages.

**Done:** **1**–**22**, **24**, **25** (local stack), **31**. **Open:** `in-progress/` — **23**, **29**, **38**, **40**. `todo/` — **32**–**37**, **39**, **41**, **42**. `blocked/` — **26**, **27**, **28**. `canceled/` — vault-file **25**, HashiCorp **30**.

**Deferred (later tickets):** real Cloudflare adapter / `thatlad build`, ChatPanel, Plane B product UX beyond APIs needed for console, observability/CDN/firewall nav from reference consoles; Deployments branch→env classification consuming Environments after **29** / **37**; GitLab (and other) Git hosting backends after **37**; one-click stack migrate across Cloud links. Impersonation tracked as **39**. Permission groups tracked as **40** (closes ticket **24** follow-up). Toast migration tracked as **41**. Extension router nav (no view stores) tracked as **42**.
