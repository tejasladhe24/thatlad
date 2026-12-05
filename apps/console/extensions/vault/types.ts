import type {
  ProjectVault,
  VaultEntry,
  VaultEnvironmentId,
} from "@thatlad/vault"

export type { ProjectVault, VaultEntry, VaultEnvironmentId }

export type VaultSort = "updated_desc" | "updated_asc" | "name_asc"

export type VaultFilterState = {
  /** Empty = all environments (environment ids). */
  environments: VaultEnvironmentId[]
  /** Empty = all projects. */
  projectIds: string[]
}

export type VaultProjectGroup = {
  projectId: string
  projectName: string
  vault: ProjectVault | null
  entries: VaultEntry[]
}
