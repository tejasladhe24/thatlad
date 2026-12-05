import type { VaultBackendId } from "./types"
import { VaultSecretBackend } from "./vault-secret-backend"

export type HashicorpVaultBackendOptions = {
  /** Vault server address, e.g. https://vault.example.com:8200 */
  address?: string
  namespace?: string
  /** KV secrets engine mount path (often `secret`). */
  mountPath?: string
}

/** HashiCorp Vault (KV) adapter stub. */
export class HashicorpVaultBackend extends VaultSecretBackend {
  readonly id: VaultBackendId = "hashicorp-vault"

  constructor(private readonly options: HashicorpVaultBackendOptions = {}) {
    super()
  }

  storeSecret(_secret: string): Promise<string> {
    void this.options
    return Promise.reject(
      new Error("HashicorpVaultBackend stub — not implemented yet")
    )
  }

  resolveSecret(_ref: string): Promise<string | null> {
    return Promise.reject(
      new Error("HashicorpVaultBackend stub — not implemented yet")
    )
  }
}
