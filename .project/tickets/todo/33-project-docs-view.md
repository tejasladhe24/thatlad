# 33 — Project docs view (`/docs`, Mintlify-like)

**Status:** todo  
**Phase:** 4  
**Depends on:** Prefer after or with [32](./32-framework-docs-app.md) so docs chrome is shared; framework shell (Phase 1) already shipped

## Goal

Give every thatlad **Project** app a first-class docs experience: visiting `/docs` (and nested paths) opens a Mintlify-like docs view — sidebar, search, MDX/Markdown pages — for that Project’s own product documentation (not the framework’s `apps/docs`).

## Scope

1. Framework (or shared package) docs view: layout + routing helpers so a Project mounts docs at `/docs/*`
2. Content discovery from a conventional Project folder (e.g. `docs/` or `content/docs/`) with sidebar generated from the tree / a small nav config
3. Mintlify-like UI: left nav, optional right TOC, search shell, readable typography; reuse chrome from **32** when possible
4. Dogfood on at least one existing app or `projects/*` (e.g. portfolio, blog, or model-router) with a few sample pages
5. Document how a Project enables `/docs` (scaffold note or short page under framework docs once **32** exists)

## Out of scope

- Framework marketing/docs site content ([32](./32-framework-docs-app.md))
- Console “Docs” nav / hosting Project docs inside the console
- Auth-gated docs, versioning, i18n, or Algolia-grade search
- CMS / remote content editing

## Done when

- [ ] A Project app serves `/docs` with Mintlify-like chrome and nested pages
- [ ] Docs content lives in-repo next to the Project (not hardcoded only in framework)
- [ ] Shared UI with **32** where practical (no duplicated docs shell)
- [ ] Brief enablement note for Project authors

## Verify

- Open `/docs` and a nested slug in the dogfood Project; nav + page render
- Confirm framework `apps/docs` and Project `/docs` are distinct surfaces (different content trees)
