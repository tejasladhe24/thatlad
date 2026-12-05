import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import type {
  IVaultEntryDao,
  VaultEntryRecord,
  VaultEnvironmentId,
} from "../ports/vault-entry-dao"

type StoredEntry = {
  id: string
  organizationId: string
  projectId: string
  name: string
  environments: VaultEnvironmentId[]
  vaultRef: string
  valueSuffix: string
  updatedAt: string
}

type EntryStore = Record<string, StoredEntry>

/**
 * Local-dev vault entry metadata stub — JSON map on disk.
 * Secret values live in FileSecretVault; this store never holds plaintext.
 */
export class FileVaultEntryDao implements IVaultEntryDao {
  constructor(private readonly storePath: string) {}

  async findById(id: string): Promise<VaultEntryRecord | null> {
    const store = await this.readStore()
    const row = store[id]
    return row ? toRecord(row) : null
  }

  async listByOrganizationId(
    organizationId: string
  ): Promise<VaultEntryRecord[]> {
    const store = await this.readStore()
    return Object.values(store)
      .filter((row) => row.organizationId === organizationId)
      .map(toRecord)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  }

  async listByProjectId(projectId: string): Promise<VaultEntryRecord[]> {
    const store = await this.readStore()
    return Object.values(store)
      .filter((row) => row.projectId === projectId)
      .map(toRecord)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  }

  async insert(record: VaultEntryRecord): Promise<void> {
    const store = await this.readStore()
    store[record.id] = toStored(record)
    await this.writeStore(store)
  }

  async update(record: VaultEntryRecord): Promise<void> {
    const store = await this.readStore()
    if (!store[record.id]) {
      throw new Error(`Vault entry not found: ${record.id}`)
    }
    store[record.id] = toStored(record)
    await this.writeStore(store)
  }

  private async readStore(): Promise<EntryStore> {
    try {
      const raw = await readFile(this.storePath, "utf8")
      const parsed: unknown = JSON.parse(raw)
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        const store: EntryStore = {}
        for (const [id, value] of Object.entries(
          parsed as Record<string, unknown>
        )) {
          if (
            value &&
            typeof value === "object" &&
            !Array.isArray(value) &&
            typeof (value as StoredEntry).id === "string" &&
            typeof (value as StoredEntry).vaultRef === "string"
          ) {
            const row = value as StoredEntry & { valueSuffix?: unknown }
            store[id] = {
              id: row.id,
              organizationId: row.organizationId,
              projectId: row.projectId,
              name: row.name,
              environments: row.environments,
              vaultRef: row.vaultRef,
              valueSuffix:
                typeof row.valueSuffix === "string" ? row.valueSuffix : "",
              updatedAt: row.updatedAt,
            }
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

  private async writeStore(store: EntryStore): Promise<void> {
    await mkdir(path.dirname(this.storePath), { recursive: true })
    await writeFile(
      this.storePath,
      `${JSON.stringify(store, null, 2)}\n`,
      "utf8"
    )
  }
}

function toStored(record: VaultEntryRecord): StoredEntry {
  return {
    id: record.id,
    organizationId: record.organizationId,
    projectId: record.projectId,
    name: record.name,
    environments: record.environments,
    vaultRef: record.vaultRef,
    valueSuffix: record.valueSuffix,
    updatedAt: record.updatedAt.toISOString(),
  }
}

function toRecord(row: StoredEntry): VaultEntryRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    name: row.name,
    environments: row.environments,
    vaultRef: row.vaultRef,
    valueSuffix: row.valueSuffix,
    updatedAt: new Date(row.updatedAt),
  }
}
