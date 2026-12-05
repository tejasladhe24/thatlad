# 29 — Console Environments extension (branch mapping)

**Status:** todo  
**Phase:** 3  
**Depends on:** [19](../in-progress/19-console-phase3-ia-nav.md); prefer after [20](../in-progress/20-console-projects-overview-ui.md) / [21](../in-progress/21-console-deployments-ui.md) / [22](../in-progress/22-console-vault-ui.md) so Deployments + Vault can consume the mapping

## Goal

Add an **Environments** console extension where users define named environments and map each to a **git branch** (e.g. `main` → Production, `dev` → Development). This is the **source of truth** for environment identity: Deployments classify by branch map, and Vault entry create/edit/list **must select those user-defined environments** — not a hardcoded `production` | `preview` | `development` enum.

## Scope

1. `apps/console/extensions/environments` with `module.ts` + page (`activitySection: "primary"`, suggest `order` between Deployments and Vault, e.g. **25**); update [`.project/console-ia.md`](../../console-ia.md)
2. Page: list environments for the active Organization (default **Project-scoped** under the active org)
3. Create/edit forms via `@tanstack/react-form` + Zod: environment **name**/slug, **branch** pattern or exact branch (`main`, `dev`, etc.)
4. Persist environments via API (or typed stub that Vault can list); keep Plane A glossary (Project ≠ Workspace)
5. **Wire Vault to dynamic environments** (required in this ticket, not a follow-on):
   - Replace hardcoded `ENVIRONMENTS` / `VaultEnvironment` enum in [`modules/vault/server/src/controller/vault-controller.ts`](../../modules/vault/server/src/controller/vault-controller.ts), [`framework/src/gateway/platform-schemas.ts`](../../framework/src/gateway/platform-schemas.ts), [`packages/vault`](../../packages/vault), and console Vault create/edit/filters
   - Vault entry `environments` become ids/slugs of Environments records the user created
   - Controller validates create/update against existing Environments for that Project/org (reject unknown ids)
   - Console Vault UI loads Environments list and uses it for checkboxes/filters (empty state if none exist yet)

## Out of scope

- Live deploy injection / resolving Vault secrets into running builds at runtime
- Full git provider OAuth / remote branch picker (text branch field is enough for v1)
- Reworking Deployments list classification in the same PR (can still show labels; prefer consuming the same Environments API when straightforward)

## Done when

- [ ] Environments appears on the activity rail with create + branch-mapping UI
- [ ] User can create an environment and bind a git branch (e.g. Production ← `main`, Development ← `dev`)
- [ ] Vault controller / schemas / client / UI no longer hardcode `production` | `preview` | `development`; create/edit only allow Environments from this extension
- [ ] Live UI QA in the PR; IA doc lists the extension

## Verify

- Create Environments “Production” → `main` and “Staging” → `dev` (custom name OK)
- Open Vault → Add entry: only those environments are selectable (not a fixed three-way enum)
- POST/PATCH vault entry with an unknown environment id fails validation
- List shows the selected environment names/slugs; no plaintext secrets
