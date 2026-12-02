# `@thatlad/module-vault`

Local-dev vault stub for BYO database connection secrets.

Production KMS / cloud secret-manager adapters are out of scope. This module only
ships a file-backed stub so the database module can store opaque `connectionRef`
values in `thatlad_console.connection_refs` instead of plaintext URLs.

## Local stub storage

| Env var           | Default                    | Purpose                                       |
| ----------------- | -------------------------- | --------------------------------------------- |
| `VAULT_STUB_PATH` | `.thatlad/vault-stub.json` | JSON map of `{ [opaqueRef]: secret }` on disk |

The gateway composition root calls `createVaultModule({ storePath })` and injects
`secretVault` into `@thatlad/module-database`. Secrets survive gateway restarts
because they live in the file, not in memory.

Example store contents:

```json
{
  "vault_abc123…": "postgresql://user:pass@localhost:5432/app"
}
```

Do not commit the stub file — `.thatlad/` is gitignored.

## Usage

```ts
import { createVaultModule } from "@thatlad/module-vault"

const vault = createVaultModule({
  storePath: process.env.VAULT_STUB_PATH ?? ".thatlad/vault-stub.json",
})

const ref = await vault.secretVault.storeSecret(connectionUrl)
const url = await vault.secretVault.resolveSecret(ref)
```
