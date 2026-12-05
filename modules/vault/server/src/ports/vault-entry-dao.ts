export type VaultEnvironment = "production" | "preview" | "development"

export interface VaultEntryRecord {
  id: string
  organizationId: string
  projectId: string
  name: string
  environments: VaultEnvironment[]
  /** Opaque vault reference — never a plaintext value */
  vaultRef: string
  /** Last up to 4 chars of the secret for masked UI — never the full value */
  valueSuffix: string
  updatedAt: Date
}

export interface IVaultEntryDao {
  findById(id: string): Promise<VaultEntryRecord | null>
  listByOrganizationId(organizationId: string): Promise<VaultEntryRecord[]>
  listByProjectId(projectId: string): Promise<VaultEntryRecord[]>
  insert(record: VaultEntryRecord): Promise<void>
  update(record: VaultEntryRecord): Promise<void>
}
