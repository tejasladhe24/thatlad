# 31 — Console UI copy audit (anti–tech-slop)

**Status:** in-progress  
**Phase:** 3  
**Depends on:** Phase 3 surfaces in flight ([19](../in-progress/19-console-phase3-ia-nav.md)–[24](../in-progress/24-console-org-gate-and-team-admin.md), [22](../in-progress/22-console-vault-ui.md))

## Goal

Replace engineering / “agent status” narration in console UI with short, user-facing product copy. Keep architecture and stub caveats in code comments and tickets — not page headers, empty states, dialogs, tooltips, or footers.

Follow `.cursor/rules/console-ui-copy.mdc` and `.agents/skills/thatlad-ui-copy/SKILL.md`.

## Audit findings (initial)

### Vault (`apps/console/extensions/vault`)

| Location                                    | Issue                                              | Direction                                       |
| ------------------------------------------- | -------------------------------------------------- | ----------------------------------------------- |
| `vault-page.tsx` subtitle                   | Mentions masking + “BYO connection registration”   | Product one-liner about Project secrets         |
| `vault-entry-list.tsx` empty (no vault)     | “Database remains for BYO…”                        | Drop Database cross-sell; say create a vault    |
| `vault-entry-list.tsx` empty (stub backend) | “stub”, “provider ticket”                          | “Not available yet — use File”                  |
| `vault-entry-list.tsx` empty (no entries)   | “only the name and metadata are shown”             | “Add a secret” / drop lecture                   |
| `create-vault-entry-dialog.tsx`             | “platform vault stub”                              | “Saved secrets stay hidden” or drop             |
| `edit-vault-entry-dialog.tsx`               | “vaulted once and never shown again”               | Softer: “Leave blank to keep the current value” |
| `create-project-vault-dialog.tsx`           | “stubs until later tickets”                        | “Other providers coming soon”                   |
| `migrate-project-vault-dialog.tsx`          | “Stub backends fail cleanly without changing refs” | “Move secrets to another backend”               |
| `backend-labels.ts` helpers                 | Env vars + ticket numbers                          | Friendly provider blurbs                        |
| `vault-filters.tsx` Add-entry title         | “provider tickets”                                 | User-facing unavailable message                 |
| `module.ts` description                     | “opaque secret handles”                            | “Project secrets”                               |

### Database (`apps/console/extensions/database`)

| Location                        | Issue                           | Direction                                     |
| ------------------------------- | ------------------------------- | --------------------------------------------- |
| `database-page.tsx` subtitle    | BYO + opaque vault ref lecture  | “Connect a Postgres database to this Project” |
| `database-page.tsx` empty       | opaque vault ref                | “Register a connection to get started”        |
| `database-right-sheet.tsx`      | opaque ref, Plane A, vault rail | Short how-to without architecture             |
| `database-sidebar.tsx`          | vault stub / not Vault rail     | Drop or one plain sentence                    |
| `module.ts` + sheet description | BYO / opaque                    | Plain “Database connections”                  |

### Deployments

| Location                        | Issue                                      | Direction                                                          |
| ------------------------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| `deployments-page.tsx` subtitle | “build adapter”, “not a live cloud deploy” | “Deployment history for this Organization” / “Coming soon” if stub |

### Auth / home

| Location                       | Issue                       | Direction                               |
| ------------------------------ | --------------------------- | --------------------------------------- |
| `home-dashboard.tsx`           | “Plane A — manage…”         | Product welcome without Plane A         |
| `create-organization-page.tsx` | “Plane A client boundaries” | “Create an Organization to collaborate” |

## Scope

1. Rewrite or delete every audited string (and any peers found with the same greps)
2. Keep behavior unchanged — copy only
3. Module / sheet / sidebar descriptions included
4. Do not weaken real empty/error states; just make them human

## Out of scope

- Visual redesign beyond copy
- Changing vault/database APIs or security behavior
- Docs under `.project/` (except this ticket)

## Done when

- [ ] No user-facing console string cites tickets, stubs, opaque refs, Plane A/B, env vars, or adapter roadmap
- [ ] Page headers / empty states / dialogs read as product UI
- [ ] Spot-check Vault, Database, Deployments, Home, create-org in the running console

## Verify

- Grep `apps/console` for: `stub`, `opaque`, `BYO`, `Plane A`, `Plane B`, `ticket`, `adapter`, `vault ref`, `plaintext`, `VAULT_`, `coming later`
- Live click-through of Vault + Database empty/dialog copy
