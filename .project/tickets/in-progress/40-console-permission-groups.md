# 40 — Console permission groups (assign + UI/API gates)

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [38](../in-progress/38-console-org-role-rbac.md) (OrgRole `member`|`admin` + Super admin); closes the deferred “permission groups” follow-up from [24](../done/24-console-org-gate-and-team-admin.md)  
**Reference:** AgentOS Auth permission groups — `packages/core/builtins/auth/api/lib/permission-groups-store.ts`, `permission-groups-routes.ts`, `rbac-store.ts`, UI `account-permission-groups-*.tsx`, gates `<Can>` / `useCan` + `requirePermissions` / `/permissions/check`

## Goal

Add **Organization-scoped permission groups** that **admin** and **Super admin** can create and assign to **Members**. A Member may belong to **many** groups. Effective access is the **union** of OrgRole defaults and all assigned groups. Gate **backend** and **UI** so features not permitted to the actor are denied (API authoritative; UI fail-closed).

## Product model (Plane A)

| Term                      | Meaning                                                                                                                                                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **OrgRole**               | Fixed membership role from [38](../in-progress/38-console-org-role-rbac.md): `member` \| `admin`                                                          |
| **Super admin**           | Platform privilege on ConsoleUser — bypasses org membership for admin actions; treat as full catalog (`*`) for gates unless a narrower rule is documented |
| **Permission group**      | Named org-scoped set of catalog permissions (`resource.action`)                                                                                           |
| **Permission**            | Catalog string (e.g. `projects.write`, `vault.read`) declared by console extensions / modules                                                             |
| **Effective permissions** | OrgRole defaults ∪ ∪(rules of all groups the Member is in for the active Organization)                                                                    |

**Admin assignment:** Organization **admin** (that org) or **Super admin** may CRUD groups, set group permissions, and add/remove Members on groups. OrgRole `member` may list/read as needed for self effective-check only — not mutate groups.

## Scope

### Schema + domain (console DB)

1. Tables (AgentOS-shaped, thatlad naming):
   - `permission_groups` — `id`, `organizationId`, `name`, `description`, `createdBy`, timestamps
   - `permission_group_rules` — `(groupId, permission)` catalog strings
   - `permission_group_members` — `(groupId, consoleUserId)` (+ `organizationId`); **many groups per Member**
2. Layering: Controller → Manager → Service → DAO; wire in auth composition root only
3. On Member remove from Organization: clear all their group memberships in that org

### Catalog + effective check

4. Permission catalog from console extension/module declarations (start with a fixed console catalog for Projects / Deployments / Environments / Vault / Storage / Members / Modules / Database; expand as extensions declare)
5. Seed OrgRole defaults (AgentOS pattern):
   - `admin` / Super admin → `*` (or explicit full admin set)
   - `member` → read/baseline set only; writes and sensitive actions come from **groups**
6. `GET` effective permissions for self; admin may query another Member in-org
7. `POST` / check endpoint: `{ permission }` → `{ allowed }` (cache OK if invalidated on group mutate)

### APIs (admin / Super admin gated)

8. List / create / get / patch / delete permission groups (org-scoped)
9. Replace group permission rules
10. Add / remove Members on a group (target must already be an org Member)
11. Mutations: `requireOrgAdmin` (or Super admin) — reuse [38](../in-progress/38-console-org-role-rbac.md) authz

### Backend feature gates

12. Platform routes for gated features call a shared `requirePermission(actor, orgId, permission)` (Manager/middleware) → **403** when denied
13. Apply first wave to high-value console mutations (e.g. project create, vault write, member invite already admin-gated; extend member-level feature permissions as catalog lands). API remains source of truth even when UI hides controls.

### Console UI

14. Organizations extension: **Permission groups** surface for the active org (list / create / policy editor / assign Members) — admin / Super admin only for mutate; product copy only
15. Shared UI gate (AgentOS `<Can>` / `useCan` pattern): fail-closed while loading/error; hide or disable unpermitted actions
16. Wire first-wave surfaces (Projects create, Vault write, etc.) through the gate once catalog + check exist

### Glossary / docs

17. Document **Permission group** under Plane A in [AGENTS.md](../../AGENTS.md) (not a synonym for OrgRole, WorkspaceRole, or Cloud link)

## Out of scope

- Impersonation — [39](./39-console-impersonation.md)
- Plane B WorkspaceRole / app User permission groups
- Self-serve Super admin promotion
- SSO → auto-assign permission groups (AgentOS has this; later ticket)
- Per-Project ACL beyond org membership + groups
- Changing OrgRole enum from [38](../in-progress/38-console-org-role-rbac.md)

## Done when

- [ ] Admin / Super admin can create groups, set catalog permissions, assign multiple groups per Member
- [ ] Effective permissions = role defaults ∪ group union; check API returns correct allow/deny
- [ ] Backend returns **403** for mutations lacking permission
- [ ] UI gates hide/block unpermitted actions (fail-closed); live UI QA on Organizations permission-groups + at least one gated feature
- [ ] Removing a Member clears their group memberships in that org
- [ ] Glossary updated; `bun run ci` green

## Verify

- Two Members, same OrgRole `member`, different groups → different `permissions/check` results and UI visibility
- Org `member` cannot create/edit groups or assign others (`403`)
- Org `admin` and Super admin can manage groups for the org (Super admin without membership)
- API deny still holds if UI is bypassed
- Reference behavior parity with AgentOS Auth › Permissions (groups + multi-assign + Can/check), adapted to thatlad glossary
