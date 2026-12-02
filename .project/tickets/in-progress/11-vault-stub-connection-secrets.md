# 11 — Vault stub for connection secrets

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [10](../done/10-database-module-gateway.md)

## Goal

Provide a minimal vault port so the database module stores opaque `connectionRef` values instead of plaintext database URLs in console/platform tables.

## Scope

1. Vault port (interface) at the consuming layer; stub or memory/file impl for local dev
2. Database module composition injects vault; URLs never written to connection_refs tables
3. Document env/local how secrets are stored in the stub

## Out of scope

- Production KMS / cloud secret manager adapters
- Full vault product UI
- Console BYO UX (**12**)

## Done when

- [ ] Registering a connection stores only an opaque ref in platform DB
- [ ] Resolving a connection for runtime goes through vault port
- [ ] SOLID / DI: no `new Vault()` inside Services

## Verify

- Inspect DB row after register: no plaintext URL; vault stub holds secret
