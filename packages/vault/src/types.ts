import type { VaultBackendId } from "./backends/types"

/** Environment record id from the Environments extension. */
export type VaultEnvironmentId = string

/** Metadata-only vault entry — never includes plaintext value. */
export interface VaultEntry {
  id: string
  organizationId: string
  projectId: string
  name: string
  /** Environment ids (not hardcoded production|preview|development). */
  environments: VaultEnvironmentId[]
  /** Opaque vault reference — never the raw value */
  vaultRef: string
  /** Last up to 4 chars for masked UI — never the full value */
  valueSuffix: string
  updatedAt: string
}

/** One vault per Project — metadata only; credentials redacted on read. */
export interface ProjectVault {
  id: string
  organizationId: string
  projectId: string
  backendId: VaultBackendId
  backendConfig: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface VaultClientOptions {
  platformUrl: string
  /** Project API token for Plane B / runtime calls */
  projectToken?: string
  /** Console session token for Plane A calls (Bearer override) */
  consoleSessionToken?: string
  /** Cookie header for Node smokes / non-browser callers */
  cookie?: string
}

export interface CreateVaultEntryInput {
  organizationId: string
  projectId: string
  name: string
  environments: VaultEnvironmentId[]
  /** One-time plaintext — vaulted server-side; never echoed on list/get */
  value: string
}

export interface UpdateVaultEntryInput {
  id: string
  name?: string
  environments?: VaultEnvironmentId[]
  /** Optional value rotation — vaulted; never echoed */
  value?: string
}

export interface ListVaultEntriesQuery {
  organizationId?: string
  projectId?: string
}

export interface CreateProjectVaultInput {
  organizationId: string
  projectId: string
  backendId: VaultBackendId
  backendConfig?: Record<string, unknown>
}

export interface MigrateProjectVaultInput {
  projectId: string
  backendId: VaultBackendId
  backendConfig?: Record<string, unknown>
}

export interface ListProjectVaultsQuery {
  organizationId: string
}
