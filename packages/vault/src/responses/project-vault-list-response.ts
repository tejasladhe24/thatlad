import type { ProjectVault } from "../types"
import { ProjectVaultResponse } from "./project-vault-response"

export type ProjectVaultListBody = {
  items: ProjectVault[]
}

export class ProjectVaultListResponse {
  constructor(readonly items: ProjectVaultResponse[]) {}

  static fromVaults(
    items: ProjectVaultResponse[]
  ): ProjectVaultListResponse {
    return new ProjectVaultListResponse(items)
  }

  static parse(data: unknown): ProjectVaultListResponse {
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Invalid project vault list response")
    }
    const row = data as Record<string, unknown>
    if (!Array.isArray(row.items)) {
      throw new Error("Invalid project vault list items")
    }
    return new ProjectVaultListResponse(
      row.items.map((item) => ProjectVaultResponse.parse(item))
    )
  }

  toJSON(): ProjectVaultListBody {
    return {
      items: this.items.map((item) => item.toJSON()),
    }
  }
}
