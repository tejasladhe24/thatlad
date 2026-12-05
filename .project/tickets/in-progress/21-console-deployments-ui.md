# 21 — Console Deployments UI

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [19](./19-console-phase3-ia-nav.md); prefer after [20](./20-console-projects-overview-ui.md)

## Goal

Add a **Deployments** console extension with a Vercel-like deployments list: project, status, environment, git/ref placeholders, time — UI-first; stub or thin API until real adapters ship.

## Scope

1. `apps/console/extensions/deployments` (`module.ts` + page; **no sidebar**)
2. Dense list/table: project, status indicator, environment (Production / Preview labels), ref/branch stub, timestamp, author stub
3. Filter chips / “Add filter” UX can be presentational if backend filters are not ready
4. Empty state explaining deploys will appear after build/adapter work (empty-first; no demo rows)
5. Wire to existing deployments module/client **only if** a safe list endpoint already exists; otherwise typed stub data behind a clear “demo/stub” boundary

## Out of scope

- Real Cloudflare / ECS / Cloud Run adapter
- `thatlad build` OCI pipeline
- Triggering production deploys from the UI

## Done when

- [x] Deployments appears on the activity rail and renders a credible list UI
- [x] No fake “success” that implies a real cloud deploy happened
- [ ] Live UI QA in the PR

## Verify

- Open Deployments: list/filters/empty or stub rows render; glossary stays Project-scoped (not Workspace)
