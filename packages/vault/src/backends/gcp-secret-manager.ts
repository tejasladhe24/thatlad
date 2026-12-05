import type { VaultBackendId } from "./types"
import { VaultSecretBackend } from "./vault-secret-backend"

export type GcpSecretManagerBackendOptions = {
  projectId?: string
}

/** Google Cloud Secret Manager adapter stub. */
export class GcpSecretManagerBackend extends VaultSecretBackend {
  readonly id: VaultBackendId = "gcp-secret-manager"

  constructor(private readonly options: GcpSecretManagerBackendOptions = {}) {
    super()
  }

  storeSecret(_secret: string): Promise<string> {
    void this.options
    return Promise.reject(
      new Error("GcpSecretManagerBackend stub — not implemented yet")
    )
  }

  resolveSecret(_ref: string): Promise<string | null> {
    return Promise.reject(
      new Error("GcpSecretManagerBackend stub — not implemented yet")
    )
  }
}
