import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { createVaultRef } from "../utils/id"

type SecretStore = Record<string, string>

/**
 * Local-dev vault stub — persists secrets as a JSON map on disk.
 * Not for production; replace with a KMS adapter later.
 */
export class FileSecretVault {
  constructor(private readonly storePath: string) {}

  async storeSecret(secret: string): Promise<string> {
    const store = await this.readStore()
    const ref = createVaultRef()
    store[ref] = secret
    await this.writeStore(store)
    return ref
  }

  async resolveSecret(ref: string): Promise<string | null> {
    const store = await this.readStore()
    return store[ref] ?? null
  }

  private async readStore(): Promise<SecretStore> {
    try {
      const raw = await readFile(this.storePath, "utf8")
      const parsed: unknown = JSON.parse(raw)
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        return parsed as SecretStore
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

  private async writeStore(store: SecretStore): Promise<void> {
    await mkdir(path.dirname(this.storePath), { recursive: true })
    await writeFile(
      this.storePath,
      `${JSON.stringify(store, null, 2)}\n`,
      "utf8"
    )
  }
}
