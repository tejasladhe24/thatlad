# 13 — Extension contribution modules (drop file-path slots)

**Status:** todo  
**Phase:** 2  
**Depends on:** Phase 1 shell; can run in parallel with [11](../in-progress/11-vault-stub-connection-secrets.md) / [12](../in-progress/12-console-byo-database-ux.md)

## Goal

Replace file-path contribution discovery (`ui/page.tsx`, `ui/sidebar.tsx`, …) with an explicit in-app contribution module API. Extensions stay first-party folders under the app — not publishable packages or a marketplace.

## Scope

1. Framework types for an extension module entry (e.g. `module.ts`) that registers contributions via a registry / `contribute()` API
2. Contribution kinds for existing chrome hosts at minimum: page, sidebar, right-sidebar, right-sheet, settings, status (and topbar if hosted)
3. Vite / scanner loads modules (glob or equivalent) into `virtual:thatlad-registry` — stop requiring fixed `ui/<slot>` filenames
4. Document: extensions are app-local feature folders; thatlad is not an extension registry

## Out of scope

- Separate npm/workspace packages per extension
- Runtime plugin install / marketplace
- Inversify / Theia DI container
- Migrating every console extension (see [14](./14-migrate-console-extensions-contribute-api.md))
- New behavior contribs (commands) — see [15](./15-shell-behavior-contributions.md)

## Done when

- [ ] Framework accepts an explicit module entry as the contribution contract
- [ ] File presence under `ui/<slot>.*` is no longer required for a contribution to load
- [ ] Shell hosts still render page / sidebar / settings / etc. from the registry
- [ ] Docs/comments state in-app folders only (no publish model)

## Verify

- A sample / scaffold extension contributes a page without `ui/page.tsx` path convention; shell shows it on the activity rail
