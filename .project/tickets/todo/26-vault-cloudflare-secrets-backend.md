# 26 — Vault Cloudflare secrets backend

**Status:** todo  
**Phase:** 3 (vault backends)  
**Depends on:** [25](./25-vault-file-secret-backend.md) (shared `VaultSecretBackend` contract + composition wiring)

## Goal

Implement the **Cloudflare** `VaultSecretBackend` stub as a real adapter (Workers Secrets Store / platform secrets API as appropriate) so production-on-Cloudflare can store opaque secret refs without a local JSON file.

## Scope

1. Implement `CloudflareSecretsBackend` in `@thatlad/vault/backends`
2. Document required env/config (`accountId`, binding, API token, etc.)
3. Wire selectable in gateway/module composition (env or config flag) without breaking the file backend default for local dev
4. Same opaque-ref contract: `storeSecret` → ref; `resolveSecret` server-side only; no console reveal

## Out of scope

- AWS / GCP backends
- Console UI to pick a backend per Organization
- Migrating existing local stub secrets into Cloudflare

## Done when

- [ ] Cloudflare backend stores and resolves secrets against a real or sandboxed Cloudflare secrets API
- [ ] Composition can choose `cloudflare-secrets` vs `file`
- [ ] Verify path documented; plaintext never returned on vault list/get

## Verify

- With Cloudflare credentials/config: create entry → resolve via backend in a smoke/script; list API shows metadata only
