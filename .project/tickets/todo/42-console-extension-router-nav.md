# 42 — Console extensions: drop view stores; navigate with the Shell router

**Status:** todo  
**Phase:** 3  
**Depends on:** [40](../in-progress/40-console-permission-groups.md) (Organization already uses `/ext/organization/{section}/{entry}` + `useParams` / `useNavigate`; shell route `ext/$extensionId/{-$section}/{-$entry}`)

## Goal

Make **URL + TanStack Router** the source of truth for extension “pages” and sidebar navigation. Do **not** reintroduce module-level external stores (`useSyncExternalStore` + mutable `let state`) for view switching.

Reference implementation (landed in **40**):

| Piece                           | Location                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| Nested Shell route              | `framework/src/shell/routing/app-router.tsx` — `ext/$extensionId/{-$section}/{-$entry}` |
| `pathToView` first segment only | `framework/src/shell/routing/view-paths.ts`                                             |
| Path helpers                    | `apps/console/extensions/organizations/utils/organization-paths.ts`                     |
| Page switch                     | `organizations-page.tsx` — `useParams({ strict: false })`                               |
| Sidebar nav                     | `organizations-sidebar.tsx` — `navigate({ href })`                                      |
| Deep link editor                | `/ext/organization/permission-groups/<groupId>`                                         |

## Audit (2026-12-06)

### Module-level view stores

| Path                                                         | Status                                             |
| ------------------------------------------------------------ | -------------------------------------------------- |
| `apps/console/extensions/organizations/hooks/view-store.ts`  | **Removed** in **40** — do not restore             |
| `apps/console/extensions/organizations/ui/view-store.ts`     | Historical only (ticket **7** era); gone from tree |
| Any other `**/view-store.ts` under `apps/console/extensions` | **None found**                                     |

No other extension currently ships a Organizations-style external view store. This ticket is about **locking the pattern**, cleaning **fake sidebar nav**, and ensuring **future multi-page extensions** use the router.

### Extension pages + sidebars

| Extension    | `module.ts` id / folder                 | Sidebar contributed?        | Multi-page / nav today                                                        | Router?                       | Action                                                                                                                       |
| ------------ | --------------------------------------- | --------------------------- | ----------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Organization | `id: "organization"` / `organizations/` | Yes                         | Members, Permission groups, group editor                                      | **Yes** (`section` / `entry`) | Reference — leave as pattern                                                                                                 |
| Projects     | folder `projects`                       | **No** (file exists unused) | `projects-sidebar.tsx` has static “Projects” + disabled “Environments (soon)” | No                            | Delete unused sidebar **or** contribute + wire real routes when Environments lives under Projects; do not keep dead nav      |
| Database     | folder `database`                       | Yes                         | Single always-pressed “Connections” button (not a real route)                 | No                            | Either drop the faux nav control or make `/ext/database/connections` (and future sections) real routes driven by `useParams` |
| Modules      | folder `modules`                        | Yes                         | Badges only — no page switch                                                  | N/A                           | Keep as chrome; no view store                                                                                                |
| Deployments  | folder `deployments`                    | No                          | Single page + local filter state                                              | N/A                           | No view store; filters stay local (or search params in a later ticket)                                                       |
| Environments | folder `environments`                   | No                          | Single page + dialogs                                                         | N/A                           | No view store                                                                                                                |
| Vault        | folder `vault`                          | No                          | Single page + dialogs / filters                                               | N/A                           | No view store                                                                                                                |
| Storage      | folder `storage`                        | No                          | Single page + dialog                                                          | N/A                           | No view store (`stub-stores.ts` is data stub, not UI nav)                                                                    |
| Preferences  | folder `preferences`                    | Settings contrib only       | N/A                                                                           | N/A                           | Out of scope                                                                                                                 |

### Local `useState` that is **not** a view store (out of scope)

Do **not** migrate these under this ticket unless they become shareable “pages”:

- Projects **grid/list** layout toggle (`projects-page.tsx`)
- Create/edit/sync **dialog** open flags across extensions
- List **filters / query / sort** (Deployments, Vault, Storage, Members tables, etc.)
- Selected `projectId` on Database / Modules / Environments pages (session UI, not a routed page)

Optional follow-up (separate ticket if needed): URL search params for filters / selected Project.

### Shell / framework

| Item                      | Notes                                                                             |
| ------------------------- | --------------------------------------------------------------------------------- |
| `ShellStore.activeViewId` | Extension **identity** sync with `/ext/<id>` — keep; not an extension view store  |
| Nested path support       | Already present — prefer `useParams` `section` / `entry` over re-parsing pathname |
| `navigate({ href })`      | Used by Organization today; acceptable until typed route tree for console exists  |

## Scope

1. Document / enforce: no new `view-store` (or equivalent module singleton) for extension navigation
2. Clean **Projects** unused sidebar file or wire it properly (no dead buttons)
3. Fix **Database** sidebar so it does not fake an active page without a URL section (route or simplify)
4. If any extension gains a second page during this work, implement it as `/ext/<id>/<section>/…` with `useNavigate` / `useParams` (Organization pattern)
5. Grep gate in PR: `view-store`, `useSyncExternalStore` under `apps/console/extensions` (allow only if justified non-nav state — prefer none)

## Out of scope

- Replacing Shell `activeViewId` / `route-store-sync`
- Toast migration ([41](./41-console-toast-errors.md))
- Moving dialog/filter state into the URL
- Renaming all extension folders to match `id` (Organization already overrides via `meta.id`)

## Done when

- [ ] Audit items above addressed (Projects sidebar + Database sidebar)
- [ ] No module-level view stores under `apps/console/extensions`
- [ ] Organization remains the reference for multi-page extensions
- [ ] PR notes the pattern for future sidebars
- [ ] `bun run ci` green

## Verify

- Organization deep links still work: `/ext/organization/members`, `/ext/organization/permission-groups`, `/ext/organization/permission-groups/<id>`
- Database / Projects sidebars no longer show non-routed “pressed” nav that disagrees with the URL
- New multi-page extension (if any) uses router params, not a store
