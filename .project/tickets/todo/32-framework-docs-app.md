# 32 — Framework docs app (`apps/docs`)

**Status:** todo  
**Phase:** 4  
**Depends on:** Phase 3 console track preferred (not a hard dep); can start when docs chrome is ready to ship

## Goal

Ship an `apps/docs` site that documents **thatlad as a framework** — getting started, glossary (Plane A / Plane B), CLI, modules, packages, shell/extensions, and deploy — with a Mintlify-like reading experience (sidebar nav, search, clean MDX pages).

## Scope

1. Add `apps/docs` as a first-class monorepo app (Vite + React, same tooling patterns as console/portfolio/blog)
2. Mintlify-like docs chrome: left nav from a content tree, page TOC, search stub or real index, dark/light via framework ThemeProvider
3. Content authored as MDX (or Markdown) under the app (e.g. `content/` or `docs/`) covering at least: overview, quick start, glossary, `thatlad` CLI, framework shell + extensions, modules layout, auth model, deploy adapters
4. Wire into workspace scripts (`dev` / typecheck) and root README structure table
5. Prefer shared docs UI primitives if ticket **33** needs the same chrome (extract to a package or framework module rather than forking)

## Out of scope

- Full API reference generated from TypeScript (can stub a “Reference” section)
- Hosted production deploy of docs (Cloudflare adapter / custom domain) — later
- In-Project `/docs` product docs view ([33](./33-project-docs-view.md))
- Console UI copy / `.project/` agent docs

## Done when

- [ ] `apps/docs` runs locally and shows a navigable docs site
- [ ] Core framework topics above have at least one page each
- [ ] Site matches monorepo app conventions (tsconfig, ThemeProvider, CI typecheck)
- [ ] Root README lists `apps/docs`

## Verify

- `bun run` / workspace filter for docs: home + a nested page + search UI shell work
- Spot-check glossary wording against AGENTS.md (Organization ≠ Workspace)
