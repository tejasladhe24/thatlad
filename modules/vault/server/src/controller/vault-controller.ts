import { VAULT_SECRET_MIN_LENGTH } from "@thatlad/vault"
import { isVaultBackendId, type VaultBackendId } from "@thatlad/vault/backends"
import {
  ProjectVaultListResponse,
  ProjectVaultResponse,
  VaultEntryListResponse,
  VaultEntryResponse,
  VaultHttpResult,
} from "@thatlad/vault/responses"

import { VAULT_ERROR_CODES } from "../constants/errors"
import type { VaultManager } from "../manager/vault-manager"
import type {
  ProjectVaultBackendConfig,
  ProjectVaultRecord,
} from "../ports/project-vault-dao"
import type { IEnvironmentValidator } from "../ports/environment-validator"
import type {
  VaultEntryRecord,
  VaultEnvironmentId,
} from "../ports/vault-entry-dao"
import {
  ProjectVaultAlreadyExistsError,
  ProjectVaultMigrateError,
  ProjectVaultNotFoundError,
} from "../service/project-vault-service"
import {
  VaultBackendNotReadyError,
  VaultProjectRequiredError,
} from "../service/vault-entry-service"

const SENSITIVE_CONFIG_KEYS = new Set([
  "masterKey",
  "token",
  "accessKey",
  "secretAccessKey",
  "password",
  "clientSecret",
  "privateKey",
])

function redactBackendConfig(
  config: ProjectVaultBackendConfig
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(config)) {
    out[key] = SENSITIVE_CONFIG_KEYS.has(key) ? "[redacted]" : value
  }
  return out
}

function toEntryResponse(item: VaultEntryRecord): VaultEntryResponse {
  return VaultEntryResponse.fromFields({
    id: item.id,
    organizationId: item.organizationId,
    projectId: item.projectId,
    name: item.name,
    environments: item.environments,
    vaultRef: item.vaultRef,
    valueSuffix: item.valueSuffix,
    updatedAt: item.updatedAt.toISOString(),
  })
}

function toVaultResponse(item: ProjectVaultRecord): ProjectVaultResponse {
  return ProjectVaultResponse.fromFields({
    id: item.id,
    organizationId: item.organizationId,
    projectId: item.projectId,
    backendId: item.backendId,
    backendConfig: redactBackendConfig(item.backendConfig),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  })
}

function parseEnvironments(value: unknown): VaultEnvironmentId[] | null {
  if (!Array.isArray(value) || value.length === 0) return null
  if (
    !value.every((item) => typeof item === "string" && item.trim().length > 0)
  ) {
    return null
  }
  return value.map((item) => (item as string).trim())
}

function parseBackendConfig(
  value: unknown
): ProjectVaultBackendConfig | undefined {
  if (value === undefined) return undefined
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return undefined
  }
  return value as ProjectVaultBackendConfig
}

export class VaultController {
  constructor(
    private readonly vaultManager: VaultManager,
    private readonly environmentValidator: IEnvironmentValidator
  ) {}

  async listEntries(query: {
    organizationId?: string
    projectId?: string
  }): Promise<VaultHttpResult> {
    if (query.projectId?.trim()) {
      const items = await this.vaultManager.listByProjectId(
        query.projectId.trim()
      )
      return VaultHttpResult.list(
        VaultEntryListResponse.fromEntries(items.map(toEntryResponse))
      )
    }
    if (query.organizationId?.trim()) {
      const items = await this.vaultManager.listByOrganizationId(
        query.organizationId.trim()
      )
      return VaultHttpResult.list(
        VaultEntryListResponse.fromEntries(items.map(toEntryResponse))
      )
    }
    return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
  }

  async getEntry(entryId: string): Promise<VaultHttpResult> {
    const item = await this.vaultManager.getEntry(entryId)
    if (!item) {
      return VaultHttpResult.notFound(VAULT_ERROR_CODES.ENTRY_NOT_FOUND)
    }
    return VaultHttpResult.ok(toEntryResponse(item))
  }

  async createEntry(input: {
    organizationId?: string
    projectId?: string
    name?: string
    environments?: unknown
    value?: string
  }): Promise<VaultHttpResult> {
    const environments = parseEnvironments(input.environments)
    const value = input.value?.trim() ?? ""
    const projectId = input.projectId?.trim() ?? ""
    if (
      !input.organizationId?.trim() ||
      !projectId ||
      !input.name?.trim() ||
      value.length < VAULT_SECRET_MIN_LENGTH ||
      !environments
    ) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }

    const environmentsValid =
      await this.environmentValidator.areValidForProject(
        projectId,
        environments
      )
    if (!environmentsValid) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.UNKNOWN_ENVIRONMENT)
    }

    try {
      const item = await this.vaultManager.createEntry({
        organizationId: input.organizationId.trim(),
        projectId,
        name: input.name.trim(),
        environments,
        value,
      })
      return VaultHttpResult.created(toEntryResponse(item))
    } catch (error) {
      if (error instanceof VaultProjectRequiredError) {
        return VaultHttpResult.badRequest(
          VAULT_ERROR_CODES.PROJECT_VAULT_NOT_FOUND
        )
      }
      if (error instanceof VaultBackendNotReadyError) {
        return VaultHttpResult.notImplemented(
          VAULT_ERROR_CODES.BACKEND_NOT_READY
        )
      }
      throw error
    }
  }

  async updateEntry(
    entryId: string,
    input: {
      name?: string
      environments?: unknown
      value?: string
    }
  ): Promise<VaultHttpResult> {
    let environments: VaultEnvironmentId[] | undefined
    if (input.environments !== undefined) {
      const parsed = parseEnvironments(input.environments)
      if (!parsed) {
        return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
      }
      environments = parsed
    }

    const value =
      input.value === undefined
        ? undefined
        : input.value.trim().length === 0
          ? undefined
          : input.value.trim()
    if (value !== undefined && value.length < VAULT_SECRET_MIN_LENGTH) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }

    try {
      if (environments) {
        const existing = await this.vaultManager.getEntry(entryId)
        if (!existing) {
          return VaultHttpResult.notFound(VAULT_ERROR_CODES.ENTRY_NOT_FOUND)
        }
        const environmentsValid =
          await this.environmentValidator.areValidForProject(
            existing.projectId,
            environments
          )
        if (!environmentsValid) {
          return VaultHttpResult.badRequest(
            VAULT_ERROR_CODES.UNKNOWN_ENVIRONMENT
          )
        }
      }

      const item = await this.vaultManager.updateEntry({
        id: entryId,
        name: input.name,
        environments,
        value,
      })

      if (!item) {
        return VaultHttpResult.notFound(VAULT_ERROR_CODES.ENTRY_NOT_FOUND)
      }

      return VaultHttpResult.ok(toEntryResponse(item))
    } catch (error) {
      if (error instanceof VaultBackendNotReadyError) {
        return VaultHttpResult.notImplemented(
          VAULT_ERROR_CODES.BACKEND_NOT_READY
        )
      }
      throw error
    }
  }

  async getProjectVault(projectId: string): Promise<VaultHttpResult> {
    if (!projectId.trim()) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }
    const item = await this.vaultManager.getProjectVault(projectId.trim())
    if (!item) {
      return VaultHttpResult.notFound(VAULT_ERROR_CODES.PROJECT_VAULT_NOT_FOUND)
    }
    return VaultHttpResult.okVault(toVaultResponse(item))
  }

  async listProjectVaults(query: {
    organizationId?: string
  }): Promise<VaultHttpResult> {
    if (!query.organizationId?.trim()) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }
    const items = await this.vaultManager.listProjectVaults(
      query.organizationId.trim()
    )
    return VaultHttpResult.listVaults(
      ProjectVaultListResponse.fromVaults(items.map(toVaultResponse))
    )
  }

  async createProjectVault(
    projectId: string,
    input: {
      organizationId?: string
      backendId?: unknown
      backendConfig?: unknown
    }
  ): Promise<VaultHttpResult> {
    if (
      !projectId.trim() ||
      !input.organizationId?.trim() ||
      !isVaultBackendId(input.backendId)
    ) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }

    const backendConfig = parseBackendConfig(input.backendConfig)
    if (input.backendConfig !== undefined && backendConfig === undefined) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }

    try {
      const item = await this.vaultManager.createProjectVault({
        organizationId: input.organizationId.trim(),
        projectId: projectId.trim(),
        backendId: input.backendId as VaultBackendId,
        backendConfig,
      })
      return VaultHttpResult.createdVault(toVaultResponse(item))
    } catch (error) {
      if (error instanceof ProjectVaultAlreadyExistsError) {
        return VaultHttpResult.conflict(VAULT_ERROR_CODES.PROJECT_VAULT_EXISTS)
      }
      throw error
    }
  }

  async migrateProjectVault(
    projectId: string,
    input: {
      backendId?: unknown
      backendConfig?: unknown
    }
  ): Promise<VaultHttpResult> {
    if (!projectId.trim() || !isVaultBackendId(input.backendId)) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }

    const backendConfig = parseBackendConfig(input.backendConfig)
    if (input.backendConfig !== undefined && backendConfig === undefined) {
      return VaultHttpResult.badRequest(VAULT_ERROR_CODES.INVALID_INPUT)
    }

    try {
      const item = await this.vaultManager.migrateProjectVault({
        projectId: projectId.trim(),
        backendId: input.backendId as VaultBackendId,
        backendConfig,
      })
      return VaultHttpResult.okVault(toVaultResponse(item))
    } catch (error) {
      if (error instanceof ProjectVaultNotFoundError) {
        return VaultHttpResult.notFound(
          VAULT_ERROR_CODES.PROJECT_VAULT_NOT_FOUND
        )
      }
      if (error instanceof ProjectVaultMigrateError) {
        return VaultHttpResult.notImplemented(VAULT_ERROR_CODES.MIGRATE_FAILED)
      }
      throw error
    }
  }
}
