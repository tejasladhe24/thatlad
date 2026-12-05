# 25 — Vault file secret backend

**Status:** todo  
**Phase:** 3 (vault backends)  
**Depends on:** [22](../in-progress/22-console-vault-ui.md); stubs in `@thatlad/vault/backends`

## Goal

Implement the **file** `VaultSecretBackend` for local-dev secret storage, and wire `@thatlad/module-vault` so composition can select it instead of (or as a thin wrap over) the ad-hoc `FileSecretVault` DAO.

## Scope

1. Implement `FileSecretBackend` in [`packages/vault/src/backends`](../../packages/vault/src/backends) (`storeSecret` / `resolveSecret`; optional `deleteSecret`)
2. Persist opaque `vault_…` → **AES-256-GCM encrypted** envelopes under `.thatlad/` (`VAULT_STUB_PATH` + `VAULT_MASTER_KEY`); file mode `0600` — never a raw plaintext JSON map
3. Adapt `@thatlad/module-vault` composition to inject `VaultSecretBackend` (file) via DI — Services depend on the abstraction, not `new FileSecretVault()`
4. Keep console Vault + Database BYO paths working; never echo plaintext in list/get responses

**Note:** Encrypted file store + `FileSecretBackend` implementation may already be partially landed from console Vault UI hardening — finish DI wiring and verify checklist if so.

## Out of scope

- Cloud KMS providers ([26](./26-vault-cloudflare-secrets-backend.md)–[28](./28-vault-gcp-secret-manager-backend.md)) / [30](./30-vault-hashicorp-vault-backend.md)
- Console create/migrate vault UI — owned by [22](../in-progress/22-console-vault-ui.md) (ProjectVault + backend picker)

## Done when

- [ ] `FileSecretBackend` is fully implemented (not a reject stub)
- [ ] Gateway vault create/list and BYO connection register still use opaque refs only
- [ ] Local verify: secret lands in the file stub; UI/API never return plaintext

## Verify

- Create a Vault entry (or register a BYO connection); inspect stub JSON for the value under `vault_…`; list/get responses omit the value
