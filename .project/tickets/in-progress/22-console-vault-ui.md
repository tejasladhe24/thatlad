# 22 — Console Vault UI

**Status:** in-progress  
**Phase:** 3  
**Depends on:** [19](./19-console-phase3-ia-nav.md); vault stub from ticket 11

## Goal

Ship a **Vault** console surface: **one vault per Project**, create-with-backend empty state, secret entries (masked), and **migrate backend** UX — never echo plaintext after save. Product name is **Vault** (not “Environment Variables”).

## Scope

1. `apps/console/extensions/vault` with `module.ts` + page (no sidebar)
2. **ProjectVault** registry: create vault (pick `backendId`), get status, migrate to another backend
3. Backend factory in module composition: `file` works (encrypted stub); cloud/HashiCorp selectable but stubbed until 26–30
4. Secret entries only after a ProjectVault exists; list grouped by Project; search/filters; create/edit via `@tanstack/react-form` + Zod
5. Clarify Vault vs Database (BYO connection registration)

## Out of scope

- Real AWS / GCP / Cloudflare / HashiCorp KMS implementations ([26](../todo/26-vault-cloudflare-secrets-backend.md)–[30](../todo/30-vault-hashicorp-vault-backend.md))
- Showing resolved secret values in the list
- Organization-shared vault handles / CI-variables
- Multi-vault per project

## Done when

- [ ] One vault per Project; create UX when missing (backend picker)
- [ ] Migrate backend UX; stub targets fail cleanly without corrupting refs
- [ ] File backend stores encrypted secrets; UI never shows plaintext
- [ ] Live UI QA in the PR

## Verify

- Project without vault → create with **file** → add secret → masked list
- Create/select stub backend → vault record exists; secret ops fail clearly until provider ticket
- Migrate to unimplemented backend aborts without breaking existing refs
