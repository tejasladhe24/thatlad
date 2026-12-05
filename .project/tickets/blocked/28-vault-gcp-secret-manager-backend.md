# 28 — Vault GCP Secret Manager backend

**Status:** blocked  
**Phase:** 3 (vault backends)  
**Blocked by:** [34](../todo/34-console-cloud-links.md) (Organization Cloud link); prefer Cloudflare vault path ([26](./26-vault-cloudflare-secrets-backend.md)) proven first  
**Depends on:** [34](../todo/34-console-cloud-links.md); [35](../todo/35-project-bind-cloud-link.md); prefer after [26](./26-vault-cloudflare-secrets-backend.md)

## Goal

Implement the **GCP Secret Manager** `VaultSecretBackend` for Projects whose Cloud link is GCP — credentials from the **Cloud link** (workload identity / SA), not ad-hoc ADC env wiring as the product auth model.

## Scope

1. Implement `GcpSecretManagerBackend` in `@thatlad/vault/backends`
2. Support `projectId` + identity from the Project’s **Cloud link**
3. Wire composition from Project Cloud link provider = GCP
4. Opaque refs only in platform/console responses

## Out of scope

- AWS / Cloudflare implementations
- File / HashiCorp backends
- Secret versioning UI in the console
- Stack migrate
- Cloud link CRUD (**34**)

## Done when

- [ ] Backend can create/resolve secrets in Secret Manager via Cloud link credentials
- [ ] Selectable by Project Cloud link provider without a separate Vault “paste keys” flow
- [ ] No plaintext in list/get

## Verify

- Against a test GCP Cloud link + Project: store → resolve; confirm console/API never echoes the value
