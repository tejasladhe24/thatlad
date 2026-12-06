# 33 — Project docs extensions (`docs/` tree)

**Status:** in-progress  
**Phase:** 4  
**Depends on:** [32](./32-framework-docs-app.md) (same ship)

## Goal

Any thatlad app built with `AppRouter` can ship product docs via a `docs/` parent-extension (Mintlify shell) and page extensions under `docs/<id>/`, served at `/docs`.

## Scope (proven with 32)

Extra non-console dogfood is **deferred**. Ticket **32** already proves the Project-docs path:

1. `defineDocsHost` / `defineDocsExtension` + `virtual:thatlad-docs-registry` (`thatladPlugin` scans `docs/`)
2. AppRouter `/docs` driven by `docsRegistry`
3. Live dogfood: [`apps/console/docs/`](../../../apps/console/docs/) (host + page extensions)
4. Other apps follow the same layout when they need docs — no separate framework work required for the pattern

## Out of scope

- Auth-gated docs, versioning, i18n, Algolia search
- CMS / remote content editing
- Additional portfolio / blog / `projects/*` sample trees (optional later)

## Done when

- [x] Docs host + page extension model works in an AppRouter app
- [x] Shared `@thatlad/framework/docs` chrome (no forked shell)
- [x] Proven via console `docs/` in [32](./32-framework-docs-app.md)

## Verify

- Console `/docs` navigates host + page extensions (covered under 32)
