# 41 — Console errors via toast API (replace inline banners)

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [40](../in-progress/40-console-permission-groups.md) (toast helper + Organizations already migrated; `AUTH_*` humanization)

## Goal

Route **API / mutation / load failures** through the shared toast API (`@workspace/ui/components/toast` + console helpers) instead of page-level inline red banners (`text-destructive` paragraphs and `error` state strings bubbled from dialogs via `onError`).

Keep **field validation** (`FieldError` / TanStack Form) inline. Do not change status badges or per-row health coloring that are not failure banners.

## Already done (ticket 40 — do not rework)

| Path                                                                                  | Notes                                                |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `apps/console/src/lib/auth-errors.ts`                                                 | `authErrorMessage` / `toastAuthError` + `AUTH_*` map |
| `apps/console/src/main.tsx`                                                           | App-root `Toaster`                                   |
| `apps/console/extensions/organizations/components/members-view.tsx`                   | Toast                                                |
| `apps/console/extensions/organizations/components/invite-member-dialog.tsx`           | Toast                                                |
| `apps/console/extensions/organizations/components/permission-groups-view.tsx`         | Toast                                                |
| `apps/console/extensions/organizations/components/create-permission-group-dialog.tsx` | Toast                                                |
| `apps/console/extensions/organizations/components/permission-group-editor-view.tsx`   | Toast (+ muted load-failed copy)                     |
| `apps/console/extensions/organizations/components/organizations-list.tsx`             | Toast                                                |
| `apps/console/src/auth/create-organization-page.tsx`                                  | Toast                                                |

## Audit — still inline / `onError` → parent banner

### Auth / session

| Path                                     | Pattern                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/console/src/auth/login-page.tsx`   | `serverError` → `<p className="text-sm text-destructive">`                                                                                 |
| `apps/console/src/auth/session-gate.tsx` | Toast already on load failure; still keeps a full-page `error` string when org list fails — decide toast-only vs keep blocking empty state |

### Projects

| Path                                                                    | Pattern                                       |
| ----------------------------------------------------------------------- | --------------------------------------------- |
| `apps/console/extensions/projects/components/projects-page.tsx`         | `error` banner + `onError` from create dialog |
| `apps/console/extensions/projects/components/create-project-dialog.tsx` | `onError(message)` on create / missing org    |

### Vault

| Path                                                                        | Pattern                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------- |
| `apps/console/extensions/vault/components/vault-page.tsx`                   | `error` banner; passes `onError={setError}` into dialogs |
| `apps/console/extensions/vault/components/create-vault-entry-dialog.tsx`    | `onError` on create / env load                           |
| `apps/console/extensions/vault/components/edit-vault-entry-dialog.tsx`      | `onError` on update / env load                           |
| `apps/console/extensions/vault/components/create-project-vault-dialog.tsx`  | `onError` on create                                      |
| `apps/console/extensions/vault/components/migrate-project-vault-dialog.tsx` | `onError` on migrate                                     |

### Environments

| Path                                                                            | Pattern                                                                          |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `apps/console/extensions/environments/components/environments-page.tsx`         | `error` banner for load / defaults / delete / git status; `onError` into dialogs |
| `apps/console/extensions/environments/components/create-environment-dialog.tsx` | `onError` on create                                                              |
| `apps/console/extensions/environments/components/edit-environment-dialog.tsx`   | `onError` on update                                                              |
| `apps/console/extensions/environments/components/sync-environments-dialog.tsx`  | `onError` on connect / sync                                                      |

### Storage

| Path                                                                   | Pattern                                       |
| ---------------------------------------------------------------------- | --------------------------------------------- |
| `apps/console/extensions/storage/components/storage-page.tsx`          | `error` banner + `onError` from create dialog |
| `apps/console/extensions/storage/components/create-storage-dialog.tsx` | `onError` on create                           |

### Database

| Path                                                            | Pattern                            |
| --------------------------------------------------------------- | ---------------------------------- |
| `apps/console/extensions/database/components/database-page.tsx` | `error` banner for load / register |

### Modules

| Path                                                          | Pattern                        |
| ------------------------------------------------------------- | ------------------------------ |
| `apps/console/extensions/modules/components/modules-page.tsx` | `error` banner for load / save |

## Out of scope (leave as-is unless clearly a failure banner)

| Path                                                                   | Why                                                |
| ---------------------------------------------------------------------- | -------------------------------------------------- |
| `apps/console/extensions/environments/components/git-status-panel.tsx` | Per-item ok/fail coloring, not a page error banner |
| `apps/console/extensions/deployments/components/deployment-status.tsx` | Deployment status chip colors                      |
| Form `FieldError` / Zod field messages across dialogs                  | Inline field validation stays                      |

## Scope

1. Prefer one shared helper (extend `toastAuthError` or add `toastError` that humanizes module codes when present and falls back to a short product message)
2. Replace page `error` state + `text-destructive` banners with toast calls
3. Drop dialog `onError` props that only exist to feed parent banners — toast from the catch site (or a thin wrapper)
4. Humanize raw API codes (`AUTH_*`, vault/db/env codes) where they surface; follow [thatlad-ui-copy](../../.agents/skills/thatlad-ui-copy/SKILL.md)
5. Grep pass: no remaining `text-sm text-destructive` used for API/mutation banners in `apps/console`

## Done when

- [ ] All audit paths above use toasts for API/load/mutation failures (or documented exception for hard session gates)
- [ ] Dialogs no longer require parent `onError` solely for inline banners
- [ ] Field validation remains inline
- [ ] Live UI QA on Projects, Vault, Environments, Storage, Database, Modules, Login
- [ ] `bun run ci`

## Verify

```bash
rg 'text-sm text-destructive' apps/console --glob '*.tsx'
rg 'onError:' apps/console/extensions --glob '*.tsx'
```

Expect only field-level / non-banner uses (or none for `onError` error-banner plumbing).
