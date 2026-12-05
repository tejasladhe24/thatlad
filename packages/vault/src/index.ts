export { VaultClient, type IVaultClient } from "./client"
export { VAULT_SECRET_MIN_LENGTH } from "./constants"
export type {
  CreateProjectVaultInput,
  CreateVaultEntryInput,
  ListProjectVaultsQuery,
  ListVaultEntriesQuery,
  MigrateProjectVaultInput,
  ProjectVault,
  UpdateVaultEntryInput,
  VaultClientOptions,
  VaultEntry,
  VaultEnvironmentId,
} from "./types"

/** Prefer `@thatlad/vault/backends` in server composition roots (keeps the HTTP client browser-safe). */
export {
  isVaultBackendId,
  VAULT_BACKEND_IDS,
  type VaultBackendId,
  type VaultBackendOptions,
} from "./backends/types"
export { VaultSecretBackend } from "./backends/vault-secret-backend"

export {
  ProjectVaultListResponse,
  ProjectVaultResponse,
  VaultEntryListResponse,
  VaultEntryResponse,
  VaultErrorResponse,
  VaultHttpResult,
} from "./responses"
export type {
  ProjectVaultListBody,
  VaultEntryListBody,
  VaultErrorBody,
  VaultHttpResultBody,
} from "./responses"
