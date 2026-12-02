# 14 — Migrate console extensions to contribute API

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [13](./13-extension-contribution-modules.md)

## Goal

Move all console extensions off file-path slots onto the contribution module API, with free folder layout inside each extension.

## Scope

1. Migrate `organizations`, `projects`, `modules`, `preferences` (and any others) to `module.ts` (or agreed entry) + `contribute()`
2. Reorganize files inside each extension as needed (no forced `ui/<slot>.tsx` names)
3. Remove dead scanner paths / stems that only existed for file-based slots
4. Keep shell behavior unchanged for users (same chrome regions, routes, settings)

## Out of scope

- New command/behavior contribution kinds ([15](../todo/15-shell-behavior-contributions.md))
- Feature-defined contribution points ([17](../todo/17-feature-defined-contribution-points.md))
- BYO-database UX ([12](./12-console-byo-database-ux.md)) — may land on old or new API depending on timing; prefer new if [13](./13-extension-contribution-modules.md) is done

## Done when

- [ ] No console extension relies on `ui/<slot>.tsx` path discovery
- [ ] Activity rail, pages, sidebars, settings, right-sheet, status still work
- [ ] `bun run ci` / typecheck green for console + framework

## Verify

- Console: open Orgs / Projects / Modules / Settings; chrome slots still populate from registered contribs
