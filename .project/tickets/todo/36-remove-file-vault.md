# 36 — Remove file-based vault

**Status:** todo  
**Phase:** 3 (vault)  
**Depends on:** [34](./34-console-cloud-links.md); prefer [35](./35-project-bind-cloud-link.md) and [26](../blocked/26-vault-cloudflare-secrets-backend.md) so a Cloud-link vault path exists before deleting the file store — **or** land removal in stages (reject File in UI first, delete store after **26**)

## Goal

Remove the **file** vault path completely — it is not a product backend and does not fit the Cloud link model. No user-facing File picker, no `.thatlad` encrypted file store as the vault secret backend, no composition default to file for Projects.

## Scope

1. Remove or gut `FileSecretBackend` / `FileSecretVault` as a selectable `VaultSecretBackend`; delete encrypted file persistence under `.thatlad/` used for vault refs (or stop writing new refs there)
2. Console Vault create / migrate: drop **File** from provider pickers; copy must not steer users to file
3. Gateway/module composition: Project vault uses Cloud-link-backed backends only; fail closed if no Cloud link / backend
4. Update env docs (`VAULT_STUB_PATH` / `VAULT_MASTER_KEY`) — remove or mark obsolete
5. Clean stubs/labels that advertise file as a provider; leave HashiCorp stub cleanup if trivial (product already canceled in **30**)
6. Supersedes canceled [25](../canceled/25-vault-file-secret-backend.md) (do not implement file backend)

## Out of scope

- Implementing Cloudflare/AWS/GCP backends (blocked **26**–**28**)
- Stack migrate of existing file-stored secrets into Cloudflare (one-off script OK if needed for local dogfood; not a product migrate feature)
- Cloud link CRUD (**34**)

## Done when

- [ ] No File option in Vault create/migrate UI
- [ ] Gateway does not store new secrets in the file vault backend
- [ ] CI / local verify: vault flows require Cloud link path or fail clearly — not silent file fallback
- [ ] Docs/env examples no longer prescribe file vault for product use

## Verify

- Attempt create vault with former file provider — rejected or option gone
- With Cloudflare Cloud link + **26**: create/resolve still works without touching `.thatlad` vault file store
