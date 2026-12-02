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

## Order (1 → 18) — Phase 2 next steps

Phase 0 (workspace foundation) and Phase 1 (framework shell + console POC) already shipped. Phase 2 tickets **1**–**10** are in `done/`; remaining work starts at **11**.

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

**Dependencies:** `1` → `2` → `3` → `4` → `5` → `6` → `7`. Tickets `8` / `9` may run in parallel after the shell (no DB hard-dep). `10` → `11` → `12` after `3`. Extension model track: `13` → `14`; `15` / `16` after `13` (prefer after `14`); `17` after `14`. `13`–`17` may run in parallel with `11`/`12` (no DB hard-dep). `18` has no hard deps (shell already exists). Extensions stay in-app folders — not publishable packages.

**Done:** **1**–**10**. **Open:** `in-progress/` — **11**, **12**, **13**, **14**, **15**, **18**. `todo/` — **16**–**17**.

**Deferred (later tickets):** real Cloudflare adapter / `thatlad build`, ChatPanel, Impersonation, Plane B product UX beyond APIs needed for console.
