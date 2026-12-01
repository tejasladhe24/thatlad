# 1 — Project tickets and docs index

**Status:** in-progress  
**Phase:** 2  
**Depends on:** —

## Goal

Establish `.project/tickets` as the only work tracker for thatlad, ban Linear for this repo, and align root README / AGENTS pointers with completed Phase 0–1 and Phase 2 next steps.

## Scope

1. `.project/tickets/README.md` with status folders, agent move rules, ordered index 1–12
2. Always-apply Cursor rule: tickets only; never Linear / `plugin-linear-linear` in this workspace
3. AGENTS.md work-tracking pointer + anti-pattern
4. Root README phase labels (0/1 done; Phase 2 current)

## Out of scope

- Implementing auth/database/deployments features (tickets **2+**)
- Creating Linear issues or project boards

## Done when

- [x] Tickets README + folders documented
- [x] `.cursor/rules/project-tickets.mdc` alwaysApply
- [x] AGENTS.md + README phase pointers present
- [x] Human can disable Linear MCP for this workspace via Customize → MCPs

## Verify

- Agent asked for “next ticket” opens `.project/tickets/todo/` and does not call Linear tools
