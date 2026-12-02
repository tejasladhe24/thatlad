# 9 — Settings contributions

**Status:** in-progress  
**Phase:** 2  
**Depends on:** Phase 1 shell (no DB hard-dep); prefer after [1](../done/01-project-tickets-and-docs-index.md)

## Goal

Ship the first `ui/settings.tsx` contribution(s) into the shell SettingsView host (theme and/or account stubs) so `/settings` is not an empty host.

## Scope

1. Console or shell builtin `ui/settings.tsx` contrib (theme and/or account section)
2. Wire into existing settings host / activity path
3. Optional: reserved deep-link settings sections in view-paths when cheap

## Out of scope

- Full account security center
- Extension enable-state persistence to DB

## Done when

- [x] Opening Settings shows at least one contributed panel
- [x] Contrib follows shell contribution conventions (meta + file path)
- [x] `pnpm typecheck` green

## Verify

- Navigate to `/settings`; contributed UI renders inside SettingsView
