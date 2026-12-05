import type { VaultBackendId } from "@thatlad/vault/backends"

import type {
  ProjectVaultBackendConfig,
  ProjectVaultRecord,
} from "../ports/project-vault-dao"
import type { VaultEntryRecord } from "../ports/vault-entry-dao"
import type {
  CreateProjectVaultInput,
  MigrateProjectVaultInput,
  ProjectVaultService,
} from "../service/project-vault-service"
import type {
  CreateVaultEntryInput,
  UpdateVaultEntryInput,
  VaultEntryService,
} from "../service/vault-entry-service"

export class VaultManager {
  constructor(
    private readonly vaultEntryService: VaultEntryService,
    private readonly projectVaultService: ProjectVaultService
  ) {}

  listByOrganizationId(organizationId: string): Promise<VaultEntryRecord[]> {
    return this.vaultEntryService.listByOrganizationId(organizationId)
  }

  listByProjectId(projectId: string): Promise<VaultEntryRecord[]> {
    return this.vaultEntryService.listByProjectId(projectId)
  }

  getEntry(id: string): Promise<VaultEntryRecord | null> {
    return this.vaultEntryService.getEntry(id)
  }

  createEntry(input: CreateVaultEntryInput): Promise<VaultEntryRecord> {
    return this.vaultEntryService.create(input)
  }

  updateEntry(input: UpdateVaultEntryInput): Promise<VaultEntryRecord | null> {
    return this.vaultEntryService.update(input)
  }

  getProjectVault(projectId: string): Promise<ProjectVaultRecord | null> {
    return this.projectVaultService.getByProjectId(projectId)
  }

  listProjectVaults(organizationId: string): Promise<ProjectVaultRecord[]> {
    return this.projectVaultService.listByOrganizationId(organizationId)
  }

  createProjectVault(
    input: CreateProjectVaultInput
  ): Promise<ProjectVaultRecord> {
    return this.projectVaultService.create(input)
  }

  migrateProjectVault(
    input: MigrateProjectVaultInput
  ): Promise<ProjectVaultRecord> {
    return this.projectVaultService.migrate(input)
  }
}

export type {
  CreateProjectVaultInput,
  MigrateProjectVaultInput,
  ProjectVaultBackendConfig,
  VaultBackendId,
}
