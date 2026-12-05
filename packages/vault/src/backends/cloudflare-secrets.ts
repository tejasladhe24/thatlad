import type { VaultBackendId } from "./types"
import { VaultSecretBackend } from "./vault-secret-backend"

export type CloudflareSecretsBackendOptions = {
  accountId?: string
  /** Future: Workers secrets / Secrets Store binding name. */
  binding?: string
}

/** Cloudflare secrets adapter stub (first deploy target for thatlad). */
export class CloudflareSecretsBackend extends VaultSecretBackend {
  readonly id: VaultBackendId = "cloudflare-secrets"

  constructor(private readonly options: CloudflareSecretsBackendOptions = {}) {
    super()
  }

  storeSecret(_secret: string): Promise<string> {
    void this.options
    return Promise.reject(
      new Error("CloudflareSecretsBackend stub — not implemented yet")
    )
  }

  resolveSecret(_ref: string): Promise<string | null> {
    return Promise.reject(
      new Error("CloudflareSecretsBackend stub — not implemented yet")
    )
  }
}
