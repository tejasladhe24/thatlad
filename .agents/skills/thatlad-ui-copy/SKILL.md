---
name: thatlad-ui-copy
description: >-
  Write and audit user-facing console UI copy for thatlad. Use when adding or
  editing page headers, empty states, dialogs, tooltips, helper text, module
  descriptions, or labels in apps/console — or when the user mentions AI slop
  copy, technical UI text, opaque refs, stubs, or ticket numbers in the UI.
---

# thatlad UI copy

Product UI is for console users. Engineering context belongs in comments, tickets, and docs.

Also follow `.cursor/rules/console-ui-copy.mdc`.

## Do

- Short, plain language: what the user can do and what happens next
- Match existing thatlad glossary in product terms (Organization, Project, Vault, Database) without teaching the architecture
- Empty states: one sentence + a clear action when useful
- Dialogs: title + one supportive sentence max

## Do not put in the UI

- Plane A / Plane B, BYO internals, opaque refs, vault stubs, AES/KMS, env var names
- Ticket numbers (“ticket 27”), adapter roadmap, “until X lands”
- Security lectures that only restate “we don’t show the secret”
- Footnotes under tables that narrate how storage works
- “AI assistant” tone: over-explaining, hedging, or stacking caveats

## Rewrite checklist

When touching console UI, grep or skim for:

`stub`, `opaque`, `BYO`, `Plane A`, `Plane B`, `ticket`, `adapter`, `vault ref`, `plaintext`, `platform vault`, `VAULT_`, `coming later`, `for now`, `not implemented`

Rewrite to user outcomes or delete.

## Handoff

If a screen still needs incomplete-feature honesty, prefer:

- “Coming soon”
- “Not available yet — use File storage”
- “Select a project first”

Never: “Provider lands in ticket N” or “stub backends fail cleanly without changing refs.”
