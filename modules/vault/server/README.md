# `@thatlad/module-vault`

Local-dev vault for opaque secrets (BYO database connection URLs and console
Vault product entries).

Production KMS / cloud secret-manager adapters are out of scope — use the
`@thatlad/vault/backends` cloud stubs when those tickets land.

## Local encrypted stub storage

| Env var / path         | Default                              | Purpose                                |
| ---------------------- | ------------------------------------ | -------------------------------------- |
| `VAULT_STUB_PATH`      | `.thatlad/vault-stub.json`           | Encrypted secret store on disk         |
| `VAULT_MASTER_KEY`     | (falls back to `BETTER_AUTH_SECRET`) | Derives AES-256-GCM key (≥16 chars)    |
| companion entries file | `.thatlad/vault-entries-stub.json`   | Vault entry metadata (never plaintext) |

Secrets are stored as AES-256-GCM envelopes (`iv` / `tag` / `ct`), not raw
strings. The store file is written with mode `0600`. Prefer a dedicated
`VAULT_MASTER_KEY`; do not reuse production auth secrets outside local-dev.

Example store (ciphertext only):

```json
{
  "version": 1,
  "secrets": {
    "vault_abc123…": {
      "v": 1,
      "alg": "aes-256-gcm",
      "iv": "…",
      "tag": "…",
      "ct": "…"
    }
  }
}
```

Legacy plaintext maps are migrated to encrypted form on read. Do not commit
stub files — `.thatlad/` is gitignored.

## Usage

```ts
import { createVaultModule } from "@thatlad/module-vault"

const vault = createVaultModule({
  storePath: process.env.VAULT_STUB_PATH ?? ".thatlad/vault-stub.json",
  masterKey: process.env.VAULT_MASTER_KEY ?? process.env.BETTER_AUTH_SECRET!,
})

const ref = await vault.secretVault.storeSecret(connectionUrl)
const url = await vault.secretVault.resolveSecret(ref)
```
