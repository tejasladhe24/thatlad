# 28 — Vault GCP Secret Manager backend

**Status:** todo  
**Phase:** 3 (vault backends)  
**Depends on:** [25](./25-vault-file-secret-backend.md)

## Goal

Implement the **GCP Secret Manager** `VaultSecretBackend` for Cloud Run / GCP deploy paths.

## Scope

1. Implement `GcpSecretManagerBackend` in `@thatlad/vault/backends`
2. Support `projectId` + ADC / workload identity style credentials
3. Composition selection via config/env alongside other backends
4. Opaque refs only in platform/console responses

## Out of scope

- AWS / Cloudflare implementations
- Secret versioning UI in the console
- Console backend picker UI

## Done when

- [ ] Backend can create/resolve secrets in Secret Manager
- [ ] Selectable from vault module composition without changing Vault UI contracts
- [ ] No plaintext in list/get

## Verify

- Against a test GCP project: store → resolve; confirm console/API never echoes the value
