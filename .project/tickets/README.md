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

## Order (1 → 36) — Phase 2 done; Phase 3 console IA/UI + Cloud links + vault; Phase 4 docs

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

### Phase 3 (open) — console IA/UI → Cloud links → vault backends → real deploy

Console primary surfaces and rail order: [../console-ia.md](../console-ia.md).

<!-- prettier-ignore -->
19. Console Phase 3 IA / primary navigation (Projects, Deployments, Vault, Storage)
20. Console Projects overview UI
21. Console Deployments UI
22. Console Vault UI
23. Console Storage UI
24. Console org gate (create/select active Organization) + Organizations as team admin (Members / Roles / permission groups)
25. Local dev stack — Compose Redis + RustFS (S3); rename `db:*` → `stack:*`; `stack:up` migrates
29. Console Environments extension (create env + git branch mapping for Deployments / Vault)
31. Console UI copy audit (anti–tech-slop) — product language only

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

> **Numbering note:** Local stack remains `in-progress/25-local-dev-stack-compose.md` (distinct from canceled vault-file **25**). Prefer unique prefixes when reconciling branches.

### Phase 4 — docs

<!-- prettier-ignore -->
32. Framework docs app (`apps/docs`) — thatlad-as-framework documentation site
33. Project docs view (`/docs`) — Mintlify-like docs UI inside a Project app

**Dependencies:** Phase 2: `1` → `2` → `3` → `4` → `5` → `6` → `7`; `8`/`9` parallel after shell; `10` → `11` → `12`; extension track `13` → `14` then `15`/`16`/`17`; `18` independent. Phase 3: `19` → `20`; `21`/`22`/`23` after `19` (can parallel); **`24` after `19`** (prefer before or with `20`). **Local stack `25`** after **`2`**. **`29` after `19`**. **`31` after `22`**. Cloud link: **`34` → `35`**; then unblock **`26`** then **`27`/`28`**; **`36`** after **`34`** (prefer after **`26`** so a replacement path exists). Phase 4: **`32`** then prefer **`33`**. Real Cloudflare adapter / `thatlad build` stays **after** this UI track. Extensions stay in-app folders — not publishable packages.

**Done:** **1**–**20**. **Open:** `in-progress/` — **19**, **20**, **21**, **22**, **24**, **25** (local stack), **31**. `todo/` — **23**, **29**, **32**–**36**. `blocked/` — **26**, **27**, **28**. `canceled/` — vault-file **25**, HashiCorp **30**.

**Deferred (later tickets):** real Cloudflare adapter / `thatlad build`, ChatPanel, Impersonation, Plane B product UX beyond APIs needed for console, observability/CDN/firewall nav from reference consoles; Deployments branch→env classification consuming Environments after **29** (Vault dynamic env selection is **in** ticket **29**); one-click stack migrate across Cloud links.
