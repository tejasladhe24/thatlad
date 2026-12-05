import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import type { VaultBackendId } from "@thatlad/vault/backends"

import type {
  IProjectVaultDao,
  ProjectVaultBackendConfig,
  ProjectVaultRecord,
} from "../ports/project-vault-dao"

type StoredProjectVault = {
  id: string
  organizationId: string
  projectId: string
  backendId: VaultBackendId
  backendConfig: ProjectVaultBackendConfig
  createdAt: string
  updatedAt: string
}

type ProjectVaultStore = Record<string, StoredProjectVault>

const BACKEND_IDS: readonly VaultBackendId[] = [
  "file",
  "aws-secrets-manager",
  "gcp-secret-manager",
  "cloudflare-secrets",
  "hashicorp-vault",
]

function isBackendId(value: unknown): value is VaultBackendId {
  return (
    typeof value === "string" &&
    (BACKEND_IDS as readonly string[]).includes(value)
  )
}

/** File-backed ProjectVault registry — metadata only, never secret values. */
export class FileProjectVaultDao implements IProjectVaultDao {
  constructor(private readonly storePath: string) {}

  async findByProjectId(projectId: string): Promise<ProjectVaultRecord | null> {
    const store = await this.readStore()
    const row = Object.values(store).find(
      (item) => item.projectId === projectId
    )
    return row ? toRecord(row) : null
  }

  async listByOrganizationId(
    organizationId: string
  ): Promise<ProjectVaultRecord[]> {
    const store = await this.readStore()
    return Object.values(store)
      .filter((row) => row.organizationId === organizationId)
      .map(toRecord)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  }

  async insert(record: ProjectVaultRecord): Promise<void> {
    const store = await this.readStore()
    const existing = Object.values(store).find(
      (row) => row.projectId === record.projectId
    )
    if (existing) {
      throw new Error(`Project vault already exists for ${record.projectId}`)
    }
    store[record.id] = toStored(record)
    await this.writeStore(store)
  }

  async update(record: ProjectVaultRecord): Promise<void> {
    const store = await this.readStore()
    if (!store[record.id]) {
      throw new Error(`Project vault not found: ${record.id}`)
    }
    store[record.id] = toStored(record)
    await this.writeStore(store)
  }

  private async readStore(): Promise<ProjectVaultStore> {
    try {
      const raw = await readFile(this.storePath, "utf8")
      const parsed: unknown = JSON.parse(raw)
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        const store: ProjectVaultStore = {}
        for (const [id, value] of Object.entries(
          parsed as Record<string, unknown>
        )) {
          if (
            value &&
            typeof value === "object" &&
            !Array.isArray(value) &&
            isBackendId((value as StoredProjectVault).backendId)
          ) {
            store[id] = value as StoredProjectVault
          }
        }
        return store
      }
      return {}
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        (error as NodeJS.ErrnoException).code === "ENOENT"
      ) {
        return {}
      }
      throw error
    }
  }

  private async writeStore(store: ProjectVaultStore): Promise<void> {
    await mkdir(path.dirname(this.storePath), { recursive: true })
    await writeFile(this.storePath, `${JSON.stringify(store, null, 2)}\n`, {
      encoding: "utf8",
      mode: 0o600,
    })
  }
}

function toStored(record: ProjectVaultRecord): StoredProjectVault {
  return {
    id: record.id,
    organizationId: record.organizationId,
    projectId: record.projectId,
    backendId: record.backendId,
    backendConfig: record.backendConfig,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

function toRecord(row: StoredProjectVault): ProjectVaultRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    backendId: row.backendId,
    backendConfig: row.backendConfig ?? {},
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}
