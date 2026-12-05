import {
  ProjectVaultListResponse,
  ProjectVaultResponse,
  VaultEntryListResponse,
  VaultEntryResponse,
  VaultErrorResponse,
} from "./responses"
import type {
  CreateProjectVaultInput,
  CreateVaultEntryInput,
  ListProjectVaultsQuery,
  ListVaultEntriesQuery,
  MigrateProjectVaultInput,
  UpdateVaultEntryInput,
  VaultClientOptions,
} from "./types"

export interface IVaultClient {
  listEntries(query: ListVaultEntriesQuery): Promise<VaultEntryListResponse>
  createEntry(input: CreateVaultEntryInput): Promise<VaultEntryResponse>
  getEntry(entryId: string): Promise<VaultEntryResponse>
  updateEntry(input: UpdateVaultEntryInput): Promise<VaultEntryResponse>
  getProjectVault(projectId: string): Promise<ProjectVaultResponse | null>
  listProjectVaults(
    query: ListProjectVaultsQuery
  ): Promise<ProjectVaultListResponse>
  createProjectVault(
    input: CreateProjectVaultInput
  ): Promise<ProjectVaultResponse>
  migrateProjectVault(
    input: MigrateProjectVaultInput
  ): Promise<ProjectVaultResponse>
}

/** Typed HTTP client for console Vault (opaque refs only). */
export class VaultClient implements IVaultClient {
  private readonly platformUrl: string
  private readonly projectToken: string | undefined
  private readonly consoleSessionToken: string | undefined
  private readonly cookie: string | undefined

  constructor(options: VaultClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
    this.consoleSessionToken = options.consoleSessionToken
    this.cookie = options.cookie
  }

  async listEntries(
    query: ListVaultEntriesQuery
  ): Promise<VaultEntryListResponse> {
    const params = new URLSearchParams()
    if (query.organizationId) {
      params.set("organizationId", query.organizationId)
    }
    if (query.projectId) {
      params.set("projectId", query.projectId)
    }
    const qs = params.toString()
    const body = await this.requestJson(
      `/api/platform/vault/entries${qs ? `?${qs}` : ""}`
    )
    return VaultEntryListResponse.parse(body)
  }

  async createEntry(input: CreateVaultEntryInput): Promise<VaultEntryResponse> {
    const body = await this.requestJson("/api/platform/vault/entries", {
      method: "POST",
      body: JSON.stringify({
        organizationId: input.organizationId,
        projectId: input.projectId,
        name: input.name,
        environments: input.environments,
        value: input.value,
      }),
    })
    return VaultEntryResponse.parse(body)
  }

  async getEntry(entryId: string): Promise<VaultEntryResponse> {
    const body = await this.requestJson(
      `/api/platform/vault/entries/${entryId}`
    )
    return VaultEntryResponse.parse(body)
  }

  async updateEntry(input: UpdateVaultEntryInput): Promise<VaultEntryResponse> {
    const body = await this.requestJson(
      `/api/platform/vault/entries/${input.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          name: input.name,
          environments: input.environments,
          value: input.value,
        }),
      }
    )
    return VaultEntryResponse.parse(body)
  }

  async getProjectVault(
    projectId: string
  ): Promise<ProjectVaultResponse | null> {
    try {
      const body = await this.requestJson(
        `/api/platform/projects/${encodeURIComponent(projectId)}/vault`
      )
      return ProjectVaultResponse.parse(body)
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "VAULT_PROJECT_VAULT_NOT_FOUND"
      ) {
        return null
      }
      throw error
    }
  }

  async listProjectVaults(
    query: ListProjectVaultsQuery
  ): Promise<ProjectVaultListResponse> {
    const params = new URLSearchParams({
      organizationId: query.organizationId,
    })
    const body = await this.requestJson(
      `/api/platform/vaults?${params.toString()}`
    )
    return ProjectVaultListResponse.parse(body)
  }

  async createProjectVault(
    input: CreateProjectVaultInput
  ): Promise<ProjectVaultResponse> {
    const body = await this.requestJson(
      `/api/platform/projects/${encodeURIComponent(input.projectId)}/vault`,
      {
        method: "POST",
        body: JSON.stringify({
          organizationId: input.organizationId,
          backendId: input.backendId,
          backendConfig: input.backendConfig,
        }),
      }
    )
    return ProjectVaultResponse.parse(body)
  }

  async migrateProjectVault(
    input: MigrateProjectVaultInput
  ): Promise<ProjectVaultResponse> {
    const body = await this.requestJson(
      `/api/platform/projects/${encodeURIComponent(input.projectId)}/vault/migrate`,
      {
        method: "POST",
        body: JSON.stringify({
          backendId: input.backendId,
          backendConfig: input.backendConfig,
        }),
      }
    )
    return ProjectVaultResponse.parse(body)
  }

  private async requestJson(
    path: string,
    init?: RequestInit
  ): Promise<unknown> {
    const response = await fetch(this.url(path), {
      ...init,
      credentials: "include",
      headers: {
        ...this.authHeaders(),
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    })
    const body: unknown = await response.json()
    if (!response.ok) {
      let message = `Request failed: ${response.status}`
      try {
        message = VaultErrorResponse.parse(body).error
      } catch {
        // keep status fallback
      }
      throw new Error(message)
    }
    return body
  }

  protected authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/json",
    }
    if (this.cookie) {
      headers.cookie = this.cookie
    }
    if (this.consoleSessionToken) {
      headers.authorization = `Bearer ${this.consoleSessionToken}`
    } else if (this.projectToken) {
      headers.authorization = `Bearer ${this.projectToken}`
    }
    return headers
  }

  protected url(path: string): string {
    return `${this.platformUrl}${path.startsWith("/") ? path : `/${path}`}`
  }
}
