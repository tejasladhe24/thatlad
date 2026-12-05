import type { VaultBackendId } from "@thatlad/vault/backends"

export type ProjectVaultBackendConfig = Record<string, unknown>

export interface ProjectVaultRecord {
  id: string
  organizationId: string
  projectId: string
  backendId: VaultBackendId
  backendConfig: ProjectVaultBackendConfig
  createdAt: Date
  updatedAt: Date
}

export interface IProjectVaultDao {
  findByProjectId(projectId: string): Promise<ProjectVaultRecord | null>
  listByOrganizationId(organizationId: string): Promise<ProjectVaultRecord[]>
  insert(record: ProjectVaultRecord): Promise<void>
  update(record: ProjectVaultRecord): Promise<void>
}
