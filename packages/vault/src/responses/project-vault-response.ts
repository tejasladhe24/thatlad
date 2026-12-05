import {
  isVaultBackendId,
  type VaultBackendId,
} from "../backends/types"
import type { ProjectVault } from "../types"

/**
 * Project vault metadata HTTP body — never includes raw credentials.
 * Sensitive `backendConfig` keys are expected to be redacted server-side.
 */
export class ProjectVaultResponse implements ProjectVault {
  constructor(
    readonly id: string,
    readonly organizationId: string,
    readonly projectId: string,
    readonly backendId: VaultBackendId,
    readonly backendConfig: Record<string, unknown>,
    readonly createdAt: string,
    readonly updatedAt: string
  ) {}

  static fromFields(fields: ProjectVault): ProjectVaultResponse {
    return new ProjectVaultResponse(
      fields.id,
      fields.organizationId,
      fields.projectId,
      fields.backendId,
      fields.backendConfig,
      fields.createdAt,
      fields.updatedAt
    )
  }

  static parse(data: unknown): ProjectVaultResponse {
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Invalid project vault response")
    }
    const row = data as Record<string, unknown>
    if (
      typeof row.id !== "string" ||
      typeof row.organizationId !== "string" ||
      typeof row.projectId !== "string" ||
      !isVaultBackendId(row.backendId) ||
      row.backendConfig === null ||
      typeof row.backendConfig !== "object" ||
      Array.isArray(row.backendConfig) ||
      typeof row.createdAt !== "string" ||
      typeof row.updatedAt !== "string"
    ) {
      throw new Error("Invalid project vault response fields")
    }
    return new ProjectVaultResponse(
      row.id,
      row.organizationId,
      row.projectId,
      row.backendId,
      row.backendConfig as Record<string, unknown>,
      row.createdAt,
      row.updatedAt
    )
  }

  toJSON(): ProjectVault {
    return {
      id: this.id,
      organizationId: this.organizationId,
      projectId: this.projectId,
      backendId: this.backendId,
      backendConfig: this.backendConfig,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
