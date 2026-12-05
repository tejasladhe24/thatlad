# 26 — Vault Cloudflare secrets backend

**Status:** blocked  
**Phase:** 3 (vault backends)  
**Blocked by:** [34](../todo/34-console-cloud-links.md) (Organization Cloud link; Cloudflare first) — prefer also [35](../todo/35-project-bind-cloud-link.md) so Projects bind a Cloud link before wiring vault  
**Depends on:** [34](../todo/34-console-cloud-links.md); [35](../todo/35-project-bind-cloud-link.md); shared `VaultSecretBackend` contract in `@thatlad/vault/backends`

## Goal

Implement the **Cloudflare** `VaultSecretBackend` so a Project whose Cloud link is Cloudflare stores opaque secret refs in the **customer’s** Cloudflare account (Workers Secrets Store / platform secrets API as appropriate) — not gateway env tokens and not a local file store.

## Scope

1. Implement `CloudflareSecretsBackend` in `@thatlad/vault/backends`
2. Resolve credentials from the **Project’s bound Cloud link** (account id + least-privilege API token already stored/redacted on the link) — do **not** invent a separate paste-SM-keys / `VAULT_CF_*` composition path for production
3. Wire module composition so vault for a Cloudflare-linked Project uses this backend
4. Same opaque-ref contract: `storeSecret` → ref; `resolveSecret` server-side only; no console reveal

## Out of scope

- AWS / GCP backends ([27](./27-vault-aws-secrets-manager-backend.md), [28](./28-vault-gcp-secret-manager-backend.md))
- Per-vault ad-hoc API tokens in the Vault UI
- File / HashiCorp backends
- Stack migrate across Cloud links
- Implementing Cloud link CRUD itself (ticket **34**)

## Done when

- [ ] Cloudflare backend stores and resolves secrets using the Project Cloud link
- [ ] No requirement on a selectable `file` backend for this path
- [ ] Verify path documented; plaintext never returned on vault list/get

## Verify

- With a Cloudflare Cloud link bound to a Project: create vault entry → resolve via backend in a smoke/script; list API shows metadata only
