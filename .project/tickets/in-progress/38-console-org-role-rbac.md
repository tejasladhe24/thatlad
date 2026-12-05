# 38 — Console OrgRole RBAC (member | admin) + Super admin

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [7](../done/07-console-members-ui-and-forms.md), [24](../done/24-console-org-gate-and-team-admin.md); glossary target in [AGENTS.md](../../AGENTS.md)

## Goal

Align runtime Plane A roles with the product glossary: **OrgRole** `member` | `admin` on organization membership, plus platform **Super admin** on **ConsoleUser**. Enforce org access and admin-only member mutations (roles are storage-only today).

## Scope

1. Change `ORG_ROLES` to `member` | `admin`; remap DB rows (`owner`/`admin` → `admin`, `developer` → `member`); create-org default role `admin`
2. Add `superAdmin` on better-auth `user` / ConsoleUser / session (seed ops only — no self-serve promote UI)
3. **ConsoleAuthzService** (Manager-side): `requireOrgAccess` / `requireOrgAdmin`; Super admin bypasses membership
4. Thread session actor into org/member (and org project list/create) gateway routes; return `403` when forbidden
5. Super admin `GET /organizations` returns all orgs
6. Update Members UI copy/defaults and smokes; remove AGENTS.md runtime-lag note when shipped

## Out of scope

- Impersonation APIs/UI — [39](../todo/39-console-impersonation.md)
- Per-project ACL beyond org membership
- Plane B `WORKSPACE_ROLES`
- Self-serve Super admin promotion UI

## Done when

- [x] OrgRole enum + data are `member` | `admin`; create-org assigns `admin`
- [x] Super admin flag on ConsoleUser; seed can mark a console user
- [x] Non-member cannot list/mutate another org’s members (`403`)
- [x] Org `member` cannot invite/kick/change roles; org `admin` can
- [x] Super admin lists all orgs and can invite/kick without membership
- [x] AGENTS.md lag note removed; `bun run ci` green

## Verify

- Migrate remaps existing memberships; invite only accepts `member` | `admin`
- Session as org member vs admin vs Super admin matches the table in the implementation plan
- Smokes invite `"member"`; Members UI copy has no owner/developer
