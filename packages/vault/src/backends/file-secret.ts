import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { createVaultRef } from "./create-vault-ref"
import {
  assertKeyLength,
  decryptSecret,
  deriveFileVaultKey,
  encryptSecret,
  isEncryptedSecretBlob,
  type EncryptedSecretBlob,
} from "./file-secret-crypto"
import type { VaultBackendId } from "./types"
import { VaultSecretBackend } from "./vault-secret-backend"

export type FileSecretBackendOptions = {
  /** Absolute or cwd-relative encrypted store path (local-dev only). */
  storePath: string
  /**
   * Master secret used to derive the AES-256-GCM key.
   * Prefer `VAULT_MASTER_KEY`; gateway may fall back to `BETTER_AUTH_SECRET` locally.
   */
  masterKey: string
}

type SecretStoreFile = {
  version: 1
  /** Opaque ref → AES-GCM ciphertext envelope (never plaintext). */
  secrets: Record<string, EncryptedSecretBlob>
}

/**
 * Local-dev file backend: AES-256-GCM at rest, mode 0600 store file.
 * Not a substitute for cloud KMS in production.
 */
export class FileSecretBackend extends VaultSecretBackend {
  readonly id: VaultBackendId = "file"

  private readonly storePath: string
  private readonly key: Buffer

  constructor(options: FileSecretBackendOptions) {
    super()
    if (!options.storePath.trim()) {
      throw new Error("FileSecretBackend requires storePath")
    }
    this.storePath = options.storePath
    this.key = deriveFileVaultKey(options.masterKey)
    assertKeyLength(this.key)
  }

  async storeSecret(secret: string): Promise<string> {
    const store = await this.readStore()
    const ref = createVaultRef()
    store.secrets[ref] = encryptSecret(secret, this.key)
    await this.writeStore(store)
    return ref
  }

  async resolveSecret(ref: string): Promise<string | null> {
    const store = await this.readStore()
    const blob = store.secrets[ref]
    if (!blob) return null
    return decryptSecret(blob, this.key)
  }

  private async readStore(): Promise<SecretStoreFile> {
    try {
      const raw = await readFile(this.storePath, "utf8")
      const parsed: unknown = JSON.parse(raw)
      const { store, dirty } = this.normalizeStore(parsed)
      if (dirty) {
        await this.writeStore(store)
      }
      return store
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        (error as NodeJS.ErrnoException).code === "ENOENT"
      ) {
        return { version: 1, secrets: {} }
      }
      throw error
    }
  }

  /**
   * Accepts v1 encrypted store, or migrates legacy plaintext maps
   * `{ [ref]: "secret" }` into encrypted envelopes and rewrites the file.
   */
  private normalizeStore(parsed: unknown): {
    store: SecretStoreFile
    dirty: boolean
  } {
    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return { store: { version: 1, secrets: {} }, dirty: false }
    }

    const root = parsed as Record<string, unknown>
    if (
      root.version === 1 &&
      root.secrets &&
      typeof root.secrets === "object"
    ) {
      const secrets: Record<string, EncryptedSecretBlob> = {}
      let dirty = false
      for (const [ref, value] of Object.entries(
        root.secrets as Record<string, unknown>
      )) {
        if (isEncryptedSecretBlob(value)) {
          secrets[ref] = value
        } else if (typeof value === "string") {
          secrets[ref] = encryptSecret(value, this.key)
          dirty = true
        }
      }
      return { store: { version: 1, secrets }, dirty }
    }

    // Legacy flat map: { vault_…: "plaintext" }
    const secrets: Record<string, EncryptedSecretBlob> = {}
    let dirty = false
    for (const [ref, value] of Object.entries(root)) {
      if (typeof value === "string") {
        secrets[ref] = encryptSecret(value, this.key)
        dirty = true
      } else if (isEncryptedSecretBlob(value)) {
        secrets[ref] = value
      }
    }
    return { store: { version: 1, secrets }, dirty }
  }

  private async writeStore(store: SecretStoreFile): Promise<void> {
    await mkdir(path.dirname(this.storePath), { recursive: true })
    await writeFile(this.storePath, `${JSON.stringify(store, null, 2)}\n`, {
      encoding: "utf8",
      mode: 0o600,
    })
  }
}
