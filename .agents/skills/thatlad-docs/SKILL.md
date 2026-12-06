---
name: thatlad-docs
description: >-
  Prepare and review in-app docs for customer-facing thatlad features. Use when
  shipping or changing extensions, modules, CLI, console surfaces, or other
  shippable product behavior — or when editing apps/*/docs,
  @thatlad/framework/docs, defineDocsHost, or documentation drift.
---

# thatlad docs (customer-facing features)

User-facing docs live **in the app**, not only in `AGENTS.md` / tickets. When a ticket ships a **customer-facing, shippable** surface, prepare and review the relevant docs in the **same PR**.

Also follow `.cursor/rules/project-tickets.mdc` (docs gate) and glossary in `AGENTS.md`.

## When docs are required

**Do** prepare/review docs for:

- New or changed **console extensions** / Shell contributions users can open
- New or changed **platform modules** (or their console/client UX)
- **CLI** commands or flags operators use
- Auth, RBAC, deploy, vault, database, environments, or other **product** flows
- Glossary / Plane A–B term changes

**Skip** docs (no `Docs: N/A` theater needed unless useful) for:

- Pure CI, formatting, lockfile, or ticket-folder chores
- Internal refactors with no user-visible or operator-visible change
- Bugfixes that do not change documented behavior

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

1. Identify which docs pages the feature affects, or whether a **new** page extension is needed.
2. Update or add the page under the app’s `docs/` tree in the **same PR** as the code.
3. Keep copy accurate and glossary-safe (Organization ≠ Workspace; no product “tenant”).
4. Prefer short, stable docs — no ticket numbers, stubs, or “lands later” roadmap narration (same product-language bar as console UI copy).

## Review (before finishing / opening the PR)

- [ ] Docs match the shipped behavior (commands, routes, roles, module layout)
- [ ] New shippable surface has a page or a clear update on an existing page
- [ ] Glossary updated only when terms changed
- [ ] Nav `slug` / `order` sensible for new pages
- [ ] Spot-check `/docs` (+ nested slug) — sidebar + **On this page** match the article
- [ ] No stale cross-links or wrong Plane A/B wording

## Anti-patterns

- Shipping a customer-facing extension/module/CLI change without docs
- Requiring docs for every chore/CI ticket
- Putting engineering-only notes in docs that belong in tickets or code comments
- Duplicating a second docs site outside the `docs/` extension model
