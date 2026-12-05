/**
 * Selectable secret-storage backends.
 * Wire a concrete adapter in a composition root — never inside Services.
 */
export type VaultBackendId =
  | "file"
  | "aws-secrets-manager"
  | "gcp-secret-manager"
  | "cloudflare-secrets"
  | "hashicorp-vault"

export const VAULT_BACKEND_IDS: readonly VaultBackendId[] = [
  "file",
  "aws-secrets-manager",
  "gcp-secret-manager",
  "cloudflare-secrets",
  "hashicorp-vault",
] as const

export function isVaultBackendId(value: unknown): value is VaultBackendId {
  return (
    typeof value === "string" &&
    (VAULT_BACKEND_IDS as readonly string[]).includes(value)
  )
}

export interface VaultBackendOptions {
  /** Opaque backend-specific config (region, project, account, paths, …). */
  [key: string]: unknown
}
