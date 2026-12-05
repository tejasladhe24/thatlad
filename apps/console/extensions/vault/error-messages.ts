/**
 * Product-facing copy for VAULT_* API codes.
 * Keep in sync with modules/vault/server/src/constants/errors.ts.
 */
export const vaultErrorMessages: Record<string, string> = {
  VAULT_ENTRY_NOT_FOUND: "That secret couldn’t be found.",
  VAULT_INVALID_INPUT: "Check your input and try again.",
  VAULT_UNKNOWN_ENVIRONMENT: "That environment isn’t available for this vault.",
  VAULT_PROJECT_VAULT_NOT_FOUND: "This Project doesn’t have a vault yet.",
  VAULT_PROJECT_VAULT_EXISTS: "This Project already has a vault.",
  VAULT_BACKEND_NOT_READY: "That storage provider isn’t available yet.",
  VAULT_MIGRATE_FAILED: "Couldn’t switch storage providers. Try again.",
}
