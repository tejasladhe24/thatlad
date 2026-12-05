import type { IProjectVaultDao } from "../ports/project-vault-dao"
import type { ISecretBackendResolver } from "../ports/secret-backend-resolver"
import type {
  IVaultEntryDao,
  VaultEntryRecord,
  VaultEnvironmentId,
} from "../ports/vault-entry-dao"
import { createVaultEntryId } from "../utils/entry-id"
import { vaultValueSuffix } from "../utils/value-suffix"

export class VaultProjectRequiredError extends Error {
  constructor(projectId: string) {
    super(`Create a Project vault before adding secrets (${projectId})`)
    this.name = "VaultProjectRequiredError"
  }
}

export class VaultBackendNotReadyError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "VaultBackendNotReadyError"
  }
}

export interface CreateVaultEntryInput {
  organizationId: string
  projectId: string
  name: string
  environments: VaultEnvironmentId[]
  /** One-time plaintext — vaulted; never returned from list/get/update. */
  value: string
}

export interface UpdateVaultEntryInput {
  id: string
  name?: string
  environments?: VaultEnvironmentId[]
  /** Optional value rotation — vaulted; never returned. */
  value?: string
}

export class VaultEntryService {
  constructor(
    private readonly entryDao: IVaultEntryDao,
    private readonly projectVaultDao: IProjectVaultDao,
    private readonly backendResolver: ISecretBackendResolver
  ) {}

  listByOrganizationId(organizationId: string): Promise<VaultEntryRecord[]> {
    return this.entryDao.listByOrganizationId(organizationId)
  }

  listByProjectId(projectId: string): Promise<VaultEntryRecord[]> {
    return this.entryDao.listByProjectId(projectId)
  }

  getEntry(id: string): Promise<VaultEntryRecord | null> {
    return this.entryDao.findById(id)
  }

  async create(input: CreateVaultEntryInput): Promise<VaultEntryRecord> {
    const projectVault = await this.projectVaultDao.findByProjectId(
      input.projectId
    )
    if (!projectVault) {
      throw new VaultProjectRequiredError(input.projectId)
    }

    let vaultRef: string
    try {
      const backend = await this.backendResolver.forProject(input.projectId)
      vaultRef = await backend.storeSecret(input.value)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Backend store failed"
      throw new VaultBackendNotReadyError(message)
    }

    const record: VaultEntryRecord = {
      id: createVaultEntryId(),
      organizationId: input.organizationId,
      projectId: input.projectId,
      name: input.name,
      environments: input.environments,
      vaultRef,
      valueSuffix: vaultValueSuffix(input.value),
      updatedAt: new Date(),
    }
    await this.entryDao.insert(record)
    return record
  }

  async update(input: UpdateVaultEntryInput): Promise<VaultEntryRecord | null> {
    const existing = await this.entryDao.findById(input.id)
    if (!existing) return null

    let vaultRef = existing.vaultRef
    let valueSuffix = existing.valueSuffix
    if (input.value !== undefined && input.value.length > 0) {
      try {
        const backend = await this.backendResolver.forProject(
          existing.projectId
        )
        vaultRef = await backend.storeSecret(input.value)
        valueSuffix = vaultValueSuffix(input.value)
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Backend store failed"
        throw new VaultBackendNotReadyError(message)
      }
    }

    const record: VaultEntryRecord = {
      ...existing,
      name: input.name?.trim() || existing.name,
      environments: input.environments ?? existing.environments,
      vaultRef,
      valueSuffix,
      updatedAt: new Date(),
    }
    await this.entryDao.update(record)
    return record
  }
}
