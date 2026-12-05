import type {
  ProjectVault,
  VaultEntry,
  VaultEnvironment,
} from "@thatlad/vault"

export type { ProjectVault, VaultEntry, VaultEnvironment }

export type VaultSort = "updated_desc" | "updated_asc" | "name_asc"

export type VaultFilterState = {
  /** Empty = all environments. */
  environments: VaultEnvironment[]
  /** Empty = all projects. */
  projectIds: string[]
}

export type VaultProjectGroup = {
  projectId: string
  projectName: string
  vault: ProjectVault | null
  entries: VaultEntry[]
}
