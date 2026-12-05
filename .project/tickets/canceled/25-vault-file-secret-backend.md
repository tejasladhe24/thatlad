# 25 — Vault file secret backend

**Status:** canceled  
**Phase:** 3 (vault backends)  
**Canceled reason:** File vault is not a product path. Superseded by [36](../todo/36-remove-file-vault.md) (remove file-based vault). Do not implement or finish DI wiring for `FileSecretBackend` as a selectable provider.

**Was depends on:** [22](../in-progress/22-console-vault-ui.md); stubs in `@thatlad/vault/backends`

## Original goal (canceled)

Implement the **file** `VaultSecretBackend` for local-dev secret storage, and wire `@thatlad/module-vault` so composition can select it instead of (or as a thin wrap over) the ad-hoc `FileSecretVault` DAO.

## Notes

- Encrypted file store may already exist from Vault UI hardening — removal is tracked in **36**, not further implementation here.
- Cloud vault backends (**26**–**28**) use Project **Cloud link** auth; they no longer depend on this ticket.
