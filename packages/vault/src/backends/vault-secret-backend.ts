import type { VaultBackendId } from "./types"

/**
 * Shared secret-store adapter. Implementations hold plaintext only inside the
 * chosen KMS / stub — callers receive opaque refs and must never persist values.
 */
export abstract class VaultSecretBackend {
  abstract readonly id: VaultBackendId

  /** Persist `secret`; return an opaque ref (e.g. `vault_…` or provider ARN/id). */
  abstract storeSecret(secret: string): Promise<string>

  /** Resolve an opaque ref to plaintext, or `null` if missing. */
  abstract resolveSecret(ref: string): Promise<string | null>

  /** Optional rotation / delete — default stub until a provider implements it. */
  async deleteSecret(_ref: string): Promise<void> {
    throw new Error(
      `deleteSecret is not implemented for vault backend "${this.id}"`
    )
  }
}
