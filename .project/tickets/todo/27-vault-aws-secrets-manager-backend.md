# 27 — Vault AWS Secrets Manager backend

**Status:** todo  
**Phase:** 3 (vault backends)  
**Depends on:** [25](./25-vault-file-secret-backend.md)

## Goal

Implement the **AWS Secrets Manager** `VaultSecretBackend` (optional KMS key) for ECS / AWS deploy paths.

## Scope

1. Implement `AwsSecretsManagerBackend` in `@thatlad/vault/backends`
2. Support region + optional `kmsKeyId`; use IAM credentials from the runtime environment
3. Composition selection via config/env alongside file (and Cloudflare when present)
4. Opaque refs only in platform/console responses

## Out of scope

- GCP / Cloudflare implementations
- Cross-account secret sharing UX
- Console backend picker UI

## Done when

- [ ] Backend can create/resolve secrets in Secrets Manager
- [ ] Selectable from vault module composition without changing Vault UI contracts
- [ ] No plaintext in list/get

## Verify

- Against a test AWS account/region: store → resolve; confirm console/API never echoes the value
