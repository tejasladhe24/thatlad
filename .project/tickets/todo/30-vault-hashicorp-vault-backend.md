# 30 — Vault HashiCorp Vault backend

**Status:** todo  
**Phase:** 3 (vault backends)  
**Depends on:** [25](./25-vault-file-secret-backend.md)

## Goal

Implement the **HashiCorp Vault** `VaultSecretBackend` so orgs can store opaque secret refs in a self-hosted or HCP Vault cluster (KV v2 or equivalent) instead of a cloud-vendor secret manager.

## Scope

1. Implement `HashicorpVaultBackend` in `@thatlad/vault/backends` (stub already present)
2. Support address/namespace, auth method config (token / AppRole / k8s — pick one v1 path and document), and mount/path prefix for KV
3. Composition selection via config/env alongside file and other cloud backends
4. Opaque refs only in platform/console responses; resolve server-side only

## Out of scope

- AWS / GCP / Cloudflare implementations
- Full Vault policy / ACL management UI in the console
- Console backend picker UI

## Done when

- [ ] Backend can create/resolve secrets against HashiCorp Vault
- [ ] Selectable from vault module composition without changing Vault UI contracts
- [ ] No plaintext in list/get

## Verify

- Against a local or HCP Vault instance: store → resolve; confirm console/API never echoes the value
