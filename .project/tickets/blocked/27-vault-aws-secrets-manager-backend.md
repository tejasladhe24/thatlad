# 27 — Vault AWS Secrets Manager backend

**Status:** blocked  
**Phase:** 3 (vault backends)  
**Blocked by:** [34](../todo/34-console-cloud-links.md) (Organization Cloud link); prefer Cloudflare vault path ([26](./26-vault-cloudflare-secrets-backend.md)) proven first  
**Depends on:** [34](../todo/34-console-cloud-links.md); [35](../todo/35-project-bind-cloud-link.md); prefer after [26](./26-vault-cloudflare-secrets-backend.md)

## Goal

Implement the **AWS Secrets Manager** `VaultSecretBackend` (optional KMS key) for Projects whose Cloud link is AWS — credentials from the **Cloud link** least-privilege role, not ad-hoc runtime env keys pasted into vault composition.

## Scope

1. Implement `AwsSecretsManagerBackend` in `@thatlad/vault/backends`
2. Support region + optional `kmsKeyId`; assume / use the role identifiers stored on the Project’s **Cloud link**
3. Wire composition from Project Cloud link provider = AWS
4. Opaque refs only in platform/console responses

## Out of scope

- GCP / Cloudflare implementations
- File / HashiCorp backends
- Cross-account secret sharing UX beyond the Cloud link model
- Stack migrate
- Cloud link CRUD (**34**)

## Done when

- [ ] Backend can create/resolve secrets in Secrets Manager via Cloud link credentials
- [ ] Selectable by Project Cloud link provider without a separate Vault “paste keys” flow
- [ ] No plaintext in list/get

## Verify

- Against a test AWS Cloud link + Project: store → resolve; confirm console/API never echoes the value
