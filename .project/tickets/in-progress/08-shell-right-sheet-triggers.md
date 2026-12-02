# 8 — Shell right-sheet triggers

**Status:** in-progress  
**Phase:** 2  
**Depends on:** Phase 1 shell (no DB hard-dep); prefer after [1](../done/01-project-tickets-and-docs-index.md)

## Goal

Add chrome and/or command-palette entry points that call `store.openRightSheet(id)` so extension contribs like `modules/ui/right-sheet.tsx` are reachable (right sheet ≠ right sidebar).

## Scope

1. Discover registered right-sheet contrib ids from the extension registry
2. Topbar and/or Cmd+K actions that open the matching right sheet
3. Keep right-sidebar host separate; do not conflate sheet vs sidebar

## Out of scope

- ChatPanel / Impersonation panels
- Redesigning sheet content for modules (existing static blurbs OK)

## Done when

- [ ] At least one path opens the modules (or any registered) right sheet from UI
- [ ] Sheet closes via existing store/dismiss behavior
- [ ] Docs or comment clarifies right-sheet vs right-sidebar

## Verify

- Boot console; open modules right sheet from chrome/command; panel visible full-height
