# 22 — Console Vault UI

**Status:** todo  
**Phase:** 3  
**Depends on:** [19](./19-console-phase3-ia-nav.md); vault stub from ticket 11

## Goal

Ship a **Vault** console surface inspired by Vercel Environment Variables: project-grouped secret/config entries, search/filters, create affordance — **never echo plaintext secrets after save**. Product name is **Vault** (not “Environment Variables” as the primary label).

## Scope

1. `apps/console/extensions/vault` (or rename/reshape existing secrets UX) with `module.ts` + page
2. Layout: tabs or sections (e.g. by Project / Shared stubs), search, filters, sort
3. Group entries by Project; show name, environments labels (Production / Preview / Development as UI tags), type, updated — values masked
4. Create/edit forms via `@tanstack/react-form` + Zod; persist through vault/opaque-ref patterns where BYO DB already does
5. Clarify relationship to Database extension: Vault = secrets/config handles; Database = BYO connection registration UI

## Out of scope

- Production KMS / cloud secret manager
- Showing resolved secret values in the list
- Full CI-variables third tab unless trivial stub

## Done when

- [ ] Vault is a primary rail destination with project-grouped, masked entries
- [ ] Post-save UI never displays plaintext secrets
- [ ] Live UI QA in the PR

## Verify

- Open Vault: grouped list + create; saved entry shows name/meta only; platform/vault stub holds the secret
