# 20 — Console Projects overview UI

**Status:** done  
**Phase:** 3  
**Depends on:** [19](./19-console-phase3-ia-nav.md)

## Goal

Rebuild the Projects console surface into a Vercel-like **projects overview**: searchable card/grid of Projects with create affordance and last-activity placeholders — org-scoped Plane A.

## Scope

1. Projects page layout: search, view toggle optional, **Create** primary action
2. Project cards: name, URL/slug placeholder, latest activity stub (commit/message/date when no deploy data yet)
3. Keep create-project flow via `@tanstack/react-form` + Zod and live `@thatlad` platform client where it already works
4. Optional left-column widgets only if cheap (e.g. empty “Recent” / usage stubs) — do not block on real metrics
5. Empty + loading + error states

## Out of scope

- Real deployment/git integration on cards (use stubs/labels until [21](./21-console-deployments-ui.md) / deploy backend) — Deployments UI later shipped separately
- Usage billing / upgrade upsells from the reference screenshots
- Plane B Workspace product UI

## Done when

- [x] Projects overview reads as a project directory, not only a create form + flat list
- [x] Create Project still works against the live gateway
- [x] Live UI QA checklist in the PR

## Verify

- Open Projects: cards/search/create; create a Project; card appears without inventing fake deploy URLs as truth
