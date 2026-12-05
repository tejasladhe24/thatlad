# 23 — Console Storage UI

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [19](../done/19-console-phase3-ia-nav.md)

## Goal

Add a **Storage** console extension with a Vercel-like storage directory: searchable table of stores (name, connected Projects, status, created) and a Create Storage affordance — UI-first; backend can be stub until a storage module exists.

## Scope

1. `apps/console/extensions/storage` with `module.ts` + page
2. Header + search (“Search provider or store…”) + Create Storage
3. Table columns: Name (type badge), Connected Projects, Status, Created; row actions stub (“Browse” disabled or placeholder)
4. Empty state; optional connect-to-Project control as non-functional or stubbed
5. Keep Plane A glossary; storage is Project-connectable, not a Workspace synonym

## Out of scope

- Real blob/S3/R2 provider implementation
- File browser / object upload UI
- Billing / public-access policy engine

## Done when

- [ ] Storage is on the activity rail with a credible directory UI
- [ ] Create/list can use stubs without pretending objects are durable in prod
- [ ] Live UI QA in the PR

## Verify

- Open Storage: table/empty/create shell works; no claim of a live object store backend unless one is wired
