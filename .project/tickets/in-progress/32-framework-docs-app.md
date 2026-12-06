# 32 — Framework + console docs (docs parent-extension)

**Status:** in-progress  
**Phase:** 4  
**Depends on:** Phase 3 console track preferred (not a hard dep)

## Goal

Ship Mintlify-like docs **inside the console app** at `/docs`, documenting thatlad-as-framework **and** console. Docs are a **parent-extension** (`docs/module.ts`) with its own shell; each docs page is a child extension under `docs/<id>/`.

## Scope

1. Framework docs chrome + host/page APIs (`defineDocsHost`, `defineDocsExtension`, `virtual:thatlad-docs-registry`)
2. AppRouter `/docs` outside `_shell`, driven by docs registry
3. `apps/console/docs/` — host + page extensions (overview, quick start, glossary, CLI, shell/extensions, modules, auth, deploy, reference)
4. Status-bar Docs link → `/docs`
5. Shared chrome so other apps can add their own `docs/` tree — pattern proven here; see [33](./33-project-docs-view.md)

## Out of scope

- Separate `apps/docs` site
- Full generated TypeScript API reference (stub OK)
- Hosted production deploy / custom domain
- MDX compile pipeline (pages may be TSX modules for now; MDX can replace page components later)

## Done when

- [x] Console `/docs` shows navigable framework + console docs
- [x] Docs pages are extensions under `apps/console/docs/<id>/`
- [x] Core topics above have at least one page each
- [x] Glossary wording matches AGENTS.md

## Verify

- Open `/docs` and a nested slug in console; sidebar + search + theme work
- Spot-check glossary (Organization ≠ Workspace)
