---
name: thatlad-docs
description: >-
  Prepare and review in-app docs for thatlad ticket work. Use when implementing
  or finishing any ticket, editing apps/*/docs or @thatlad/framework/docs, or
  when the user mentions docs, /docs, defineDocsHost, or documentation drift.
---

# thatlad docs (every ticket)

User-facing docs live **in the app**, not only in `AGENTS.md` / tickets. Every ticket that changes product behavior, APIs, CLI, glossary, or architecture must **prepare and review** the relevant docs before the ticket is left `in-progress` finished.

Also follow `.cursor/rules/project-tickets.mdc` (docs gate) and glossary in `AGENTS.md`.

## Where docs live

| Surface                       | Path                                                  | Notes                                              |
| ----------------------------- | ----------------------------------------------------- | -------------------------------------------------- |
| Console (framework + console) | [`apps/console/docs/`](../../../apps/console/docs/)   | Parent `module.ts` + page extensions               |
| Other Project apps            | `<app>/docs/`                                         | Same host/page extension model                     |
| Docs chrome / APIs            | [`framework/src/docs/`](../../../framework/src/docs/) | `defineDocsHost`, `defineDocsExtension`, DocsShell |

Convention:

```text
docs/
  module.ts              # defineDocsHost({ title, … })
  <page-id>/
    module.ts            # defineDocsExtension({ name, slug?, order }, contribute => contribute("docs-page", Page))
    page.tsx             # page body (TSX today; MDX OK later)
```

Wire `docsRegistry` from `virtual:thatlad-docs-registry` into `AppRouter` (console already does).

## Prepare (while implementing)

1. Identify which docs pages the ticket affects (CLI, auth, modules, glossary, shell/extensions, deploy, …) or whether a **new** page/extension is needed.
2. Update or add the page under the app’s `docs/` tree in the **same PR** as the code.
3. Keep copy accurate and glossary-safe (Organization ≠ Workspace; no product “tenant”).
4. Prefer short, stable docs — no ticket numbers, stubs, or “lands later” roadmap narration (same product-language bar as console UI copy).

## Review (before finishing the ticket / opening the PR)

- [ ] Docs still match the shipped behavior (commands, routes, roles, module layout)
- [ ] New public surface has at least a mention or page (or an intentional “Reference” stub update)
- [ ] Glossary pages untouched unless the ticket changed terms — if changed, update glossary
- [ ] Nav order / `slug` / `order` sensible for new pages
- [ ] Spot-check `/docs` (and a nested slug) in the affected app — sidebar + **On this page** match the article
- [ ] No stale cross-links or wrong Plane A/B wording

If the ticket truly has **no** docs impact (pure CI, ticket-folder-only chore, internal rename with no user/docs surface), say so in the PR test plan: `Docs: N/A — <reason>`.

## Anti-patterns

- Shipping a ticket that changes console/framework behavior without touching `docs/`
- Putting engineering-only notes in docs that belong in tickets or code comments
- Duplicating a second docs site outside the `docs/` extension model
