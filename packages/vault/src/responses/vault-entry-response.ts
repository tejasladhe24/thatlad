import type { VaultEntry, VaultEnvironmentId } from "../types"

function isEnvironmentList(value: unknown): value is VaultEnvironmentId[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.length > 0)
  )
}

/**
 * Metadata-only vault entry HTTP body — never includes plaintext `value`.
 * Use `parse` on the client; `fromFields` / `toJSON` on the server.
 */
export class VaultEntryResponse implements VaultEntry {
  constructor(
    readonly id: string,
    readonly organizationId: string,
    readonly projectId: string,
    readonly name: string,
    readonly environments: VaultEnvironmentId[],
    readonly vaultRef: string,
    readonly valueSuffix: string,
    readonly updatedAt: string
  ) {}

  static fromFields(fields: VaultEntry): VaultEntryResponse {
    return new VaultEntryResponse(
      fields.id,
      fields.organizationId,
      fields.projectId,
      fields.name,
      fields.environments,
      fields.vaultRef,
      fields.valueSuffix,
      fields.updatedAt
    )
  }

  static parse(data: unknown): VaultEntryResponse {
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Invalid vault entry response")
    }
    const row = data as Record<string, unknown>
    if (
      typeof row.id !== "string" ||
      typeof row.organizationId !== "string" ||
      typeof row.projectId !== "string" ||
      typeof row.name !== "string" ||
      !isEnvironmentList(row.environments) ||
      typeof row.vaultRef !== "string" ||
      typeof row.updatedAt !== "string"
    ) {
      throw new Error("Invalid vault entry response fields")
    }
    if ("value" in row && row.value !== undefined) {
      throw new Error("Vault entry response must not include plaintext value")
    }
    const valueSuffix =
      typeof row.valueSuffix === "string" ? row.valueSuffix : ""
    return new VaultEntryResponse(
      row.id,
      row.organizationId,
      row.projectId,
      row.name,
      row.environments,
      row.vaultRef,
      valueSuffix,
      row.updatedAt
    )
  }

  toJSON(): VaultEntry {
    return {
      id: this.id,
      organizationId: this.organizationId,
      projectId: this.projectId,
      name: this.name,
      environments: this.environments,
      vaultRef: this.vaultRef,
      valueSuffix: this.valueSuffix,
      updatedAt: this.updatedAt,
    }
  }
}
