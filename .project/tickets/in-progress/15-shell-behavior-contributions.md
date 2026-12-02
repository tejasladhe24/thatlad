# 15 — Shell behavior contributions (commands / actions)

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [13](./13-extension-contribution-modules.md); prefer after [14](./14-migrate-console-extensions-contribute-api.md)

## Goal

Add contribution kinds for behavior (not only chrome UI regions) — at least commands/actions that the shell command palette (and later menus/toolbars) can collect from extensions.

## Scope

1. Framework contribution interface(s) for commands/actions (id, label, run/handler)
2. Registry collects them from extension modules
3. Wire command palette (and/or a minimal consumer) to contributed commands
4. At least one console extension registers a real command as proof

## Out of scope

- Full Theia menu/keybinding contribution matrix
- VS Code-compatible command API
- Extension marketplace

## Done when

- [x] Extensions can register commands via the contribute API
- [x] Command palette lists/runs at least one extension-contributed command
- [x] No new file-path convention required for commands

## Verify

- Open command palette; contributed command appears and executes
