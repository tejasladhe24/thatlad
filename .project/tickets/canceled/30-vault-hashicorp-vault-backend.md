# 30 — Vault HashiCorp Vault backend

**Status:** canceled  
**Phase:** 3 (vault backends)  
**Canceled reason:** Product vault backends are **AWS Secrets Manager**, **GCP Secret Manager**, and **Cloudflare secrets** only (via Organization **Cloud link**). HashiCorp Vault is not a product option.

**Was depends on:** [25](./25-vault-file-secret-backend.md)

## Original goal (canceled)

Implement the **HashiCorp Vault** `VaultSecretBackend` so orgs can store opaque secret refs in a self-hosted or HCP Vault cluster (KV v2 or equivalent) instead of a cloud-vendor secret manager.

## Notes

- Existing stub under `@thatlad/vault/backends` may be deleted or left inert when cleaning vault providers; no product picker or composition path for HashiCorp.
