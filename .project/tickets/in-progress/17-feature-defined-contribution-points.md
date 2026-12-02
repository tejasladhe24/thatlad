# 17 — Feature-defined contribution points

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [13](./13-extension-contribution-modules.md), [14](./14-migrate-console-extensions-contribute-api.md)

## Goal

Allow an extension (not only the framework shell) to define contribution points that other in-app extensions can plug into — e.g. Organizations exposes a toolbar/actions hook; another extension registers into it.

## Scope

1. Framework helper for declaring a named contribution point (multi-contributor list) and consuming it
2. One real console example (e.g. org toolbar / project header actions)
3. Keep everything in-app; no package publish model

## Out of scope

- Runtime third-party plugins
- Full workbench layout contribution system (Theia widgets/migrations)

## Done when

- [x] A non-shell extension defines a contribution point
- [x] A second extension contributes to it and UI reflects the contribution
- [x] Pattern is documented briefly for app authors

## Verify

- Disable/remove the contributing extension; host feature still runs without that contribution
