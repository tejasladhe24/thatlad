import type { VaultBackendId } from "@thatlad/vault/backends"

import type {
  IProjectVaultDao,
  ProjectVaultBackendConfig,
  ProjectVaultRecord,
} from "../ports/project-vault-dao"
import type { IVaultEntryDao } from "../ports/vault-entry-dao"
import type { ISecretBackendResolver } from "../ports/secret-backend-resolver"
import { createProjectVaultId } from "../utils/project-vault-id"
import { vaultValueSuffix } from "../utils/value-suffix"

export class ProjectVaultAlreadyExistsError extends Error {
  constructor(projectId: string) {
    super(`Project vault already exists for ${projectId}`)
    this.name = "ProjectVaultAlreadyExistsError"
  }
}

export class ProjectVaultNotFoundError extends Error {
  constructor(projectId: string) {
    super(`Project vault not found for ${projectId}`)
    this.name = "ProjectVaultNotFoundError"
  }
}

export class ProjectVaultMigrateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ProjectVaultMigrateError"
  }
}

export interface CreateProjectVaultInput {
  organizationId: string
  projectId: string
  backendId: VaultBackendId
  backendConfig?: ProjectVaultBackendConfig
}

export interface MigrateProjectVaultInput {
  projectId: string
  backendId: VaultBackendId
  backendConfig?: ProjectVaultBackendConfig
}

export class ProjectVaultService {
  constructor(
    private readonly projectVaultDao: IProjectVaultDao,
    private readonly entryDao: IVaultEntryDao,
    private readonly backendResolver: ISecretBackendResolver
  ) {}

  getByProjectId(projectId: string): Promise<ProjectVaultRecord | null> {
    return this.projectVaultDao.findByProjectId(projectId)
  }

  listByOrganizationId(organizationId: string): Promise<ProjectVaultRecord[]> {
    return this.projectVaultDao.listByOrganizationId(organizationId)
  }

  async create(input: CreateProjectVaultInput): Promise<ProjectVaultRecord> {
    const existing = await this.projectVaultDao.findByProjectId(input.projectId)
    if (existing) {
      throw new ProjectVaultAlreadyExistsError(input.projectId)
    }

    // Validate backend can be constructed (stubs ok — create only registers).
    this.backendResolver.build(input.backendId, input.backendConfig)

    const now = new Date()
    const record: ProjectVaultRecord = {
      id: createProjectVaultId(),
      organizationId: input.organizationId,
      projectId: input.projectId,
      backendId: input.backendId,
      backendConfig: input.backendConfig ?? {},
      createdAt: now,
      updatedAt: now,
    }
    await this.projectVaultDao.insert(record)
    return record
  }

  /**
   * Copy all entry secrets to the target backend, then flip ProjectVault.
   * On failure, leaves source vault and entry refs unchanged.
   */
  async migrate(input: MigrateProjectVaultInput): Promise<ProjectVaultRecord> {
    const current = await this.projectVaultDao.findByProjectId(input.projectId)
    if (!current) {
      throw new ProjectVaultNotFoundError(input.projectId)
    }

    if (
      current.backendId === input.backendId &&
      JSON.stringify(current.backendConfig ?? {}) ===
        JSON.stringify(input.backendConfig ?? {})
    ) {
      return current
    }

    const source = this.backendResolver.build(
      current.backendId,
      current.backendConfig
    )
    const target = this.backendResolver.build(
      input.backendId,
      input.backendConfig
    )

    const entries = await this.entryDao.listByProjectId(input.projectId)
    const nextRefs: { id: string; vaultRef: string; valueSuffix: string }[] =
      []

    try {
      for (const entry of entries) {
        const plaintext = await source.resolveSecret(entry.vaultRef)
        if (plaintext === null) {
          throw new ProjectVaultMigrateError(
            `Missing secret for entry ${entry.id} (${entry.vaultRef})`
          )
        }
        const vaultRef = await target.storeSecret(plaintext)
        nextRefs.push({
          id: entry.id,
          vaultRef,
          valueSuffix: vaultValueSuffix(plaintext),
        })
      }
    } catch (error) {
      if (error instanceof ProjectVaultMigrateError) throw error
      const message =
        error instanceof Error ? error.message : "Backend migrate failed"
      throw new ProjectVaultMigrateError(message)
    }

    for (const entry of entries) {
      const mapped = nextRefs.find((item) => item.id === entry.id)
      if (!mapped) continue
      await this.entryDao.update({
        ...entry,
        vaultRef: mapped.vaultRef,
        valueSuffix: mapped.valueSuffix,
        updatedAt: new Date(),
      })
    }

    const updated: ProjectVaultRecord = {
      ...current,
      backendId: input.backendId,
      backendConfig: input.backendConfig ?? {},
      updatedAt: new Date(),
    }
    await this.projectVaultDao.update(updated)
    return updated
  }
}
