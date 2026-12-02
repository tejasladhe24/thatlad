# 18 — Framework ThemeProvider (shared app theming)

**Status:** in-progress  
**Phase:** 2  
**Depends on:** none (shell already ships; can run anytime)

## Goal

Move the duplicated app-local `ThemeProvider` / `useTheme` into `@thatlad/framework` so project apps (console, portfolio, blog, future scaffolds) import once instead of copying `src/components/theme-provider.tsx` per app.

## Context

Today the same ~230-line provider lives in:

- `apps/console/src/components/theme-provider.tsx` (wired in `main.tsx`; used by preferences)
- `apps/portfolio/src/components/theme-provider.tsx`
- `apps/blog/src/components/theme-provider.tsx`

Behavior is shared: light / dark / system, `localStorage`, `prefers-color-scheme`, optional transition disable, `d` key toggle, cross-tab `storage` sync.

## Scope

1. Add framework theme module (e.g. under `framework/src/shell/theme/` or `framework/src/theme/`) exporting `ThemeProvider`, `useTheme`, and shared types (`Theme`, props)
2. Export from the shell (or a dedicated framework subpath) so apps can import without reimplementing
3. Migrate console, portfolio, and blog to the framework export; delete local copies
4. Optionally wrap inside `ShellRoot` / `mountShell` with overridable `defaultTheme` / `storageKey` so shell apps get theming by default — keep a standalone export for non-shell apps (portfolio/blog)
5. Update scaffold / create-app docs or templates if they currently copy a theme provider

## Out of scope

- Redesigning the token / CSS variable system (`@workspace/ui` globals)
- Per-extension theme contributions
- Server-side / FOUC script injection beyond what the current provider does

## Done when

- [ ] Single framework-owned `ThemeProvider` + `useTheme`
- [ ] Console / portfolio / blog import from framework; no app-local `theme-provider.tsx`
- [ ] Preferences (or equivalent) still toggles theme via `useTheme`
- [ ] Apps can still set `defaultTheme` and `storageKey`

## Verify

- Toggle theme in console preferences and with `d`; class on `<html>` and persistence still work
- Portfolio / blog theming unchanged after import swap
- Grep: no duplicated `ThemeProviderContext` / app-local theme-provider files left under `apps/`
