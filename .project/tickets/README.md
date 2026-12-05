# Tickets

Work items live in status folders. **Do them in numeric order** (filename prefix).

| Status          | Folder         |
| --------------- | -------------- |
| Backlog / ready | `todo/`        |
| Active          | `in-progress/` |
| Finished        | `done/`        |

**Linear is disabled for this project.** Do not create or sync thatlad work in Linear. See `.cursor/rules/project-tickets.mdc`. To stop Linear MCP tools loading in this workspace: Cursor → Customize → MCPs → disable **Linear** (leaves it available in other projects).

**Git / PRs:** open ticket branches as `feat|fix|chore/<n>-slug` into **`dev`** (squash one ticket; stack + rebase-merge to batch). Promote with `DEPLOYMENT dev->main: …` only when asked. Full rules: [`.agents/skills/thatlad-git-workflow/SKILL.md`](../../.agents/skills/thatlad-git-workflow/SKILL.md).

### Agent status rules

1. When implementation **starts**, move the ticket `todo/` → `in-progress/` and set `**Status:** in-progress`.
2. When implementation **finishes**, leave the ticket in `in-progress/`. **Do not** move it to `done/`.
3. Only the **ticket reconciliation** process moves tickets into `done/` (and updates `**Status:** done`).

Agents must never promote tickets to `done/` themselves.

## Order (1 → 33) — Phase 2 done; Phase 3 console IA/UI + local stack + vault backends; Phase 4 docs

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

### Phase 3 (open) — console IA/UI → then real deploy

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

### Vault backends (after 22) — selectable `VaultSecretBackend` providers

Stubs live in [`packages/vault/src/backends`](../../packages/vault/src/backends). Implement one provider per ticket; wire via module composition (file remains local default).

> **Numbering note:** `dev` also shipped ticket files `25-vault-file-secret-backend` … `28` / `30` while this branch keeps **25** for local stack. Renumber the vault-backend files when landing / reconciling so prefixes stay unique.

<!-- prettier-ignore -->
25. Vault file secret backend (implement + DI wiring) — file `todo/25-vault-file-secret-backend.md`
26. Vault Cloudflare secrets backend
27. Vault AWS Secrets Manager backend
28. Vault GCP Secret Manager backend
30. Vault HashiCorp Vault backend

### Phase 4 — docs

<!-- prettier-ignore -->
32. Framework docs app (`apps/docs`) — thatlad-as-framework documentation site
33. Project docs view (`/docs`) — Mintlify-like docs UI inside a Project app

**Dependencies:** Phase 2: `1` → `2` → `3` → `4` → `5` → `6` → `7`; `8`/`9` parallel after shell; `10` → `11` → `12`; extension track `13` → `14` then `15`/`16`/`17`; `18` independent. Phase 3: `19` → `20`; `21`/`22`/`23` after `19` (can parallel); **`24` after `19`** (prefer before or with `20` so Projects/Modules/Database use active org). **Local stack `25`** after **`2`** (parallel with console UI; prefer before Storage UI dogfood against RustFS/S3). **`29` after `19`** (prefer after 20–22 so Deployments/Vault can consume mappings later). **`31` after `22`** (can parallel with remaining Phase 3 UI polish). Vault backends: **file-backend after `22`**; cloud provider backends after file-backend (can parallel). Phase 4: **`32`** then prefer **`33`** (shared docs chrome); both after Phase 3 preferred, not hard-blocked. Real Cloudflare adapter / `thatlad build` stays **after** this UI track. Extensions stay in-app folders — not publishable packages.

**Done:** **1**–**20**. **Open:** `in-progress/` — **19**, **20**, **21**, **22**, **24**, **25** (local stack). `todo/` — **23**, vault backends **25**–**28** / **30**, **29**, **31**–**33**.

**Deferred (later tickets):** real Cloudflare adapter / `thatlad build`, ChatPanel, Impersonation, Plane B product UX beyond APIs needed for console, observability/CDN/firewall nav from reference consoles; Deployments branch→env classification consuming Environments after **29** (Vault dynamic env selection is **in** ticket **29**).
