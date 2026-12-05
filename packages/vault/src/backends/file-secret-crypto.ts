import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto"

const ALGO = "aes-256-gcm" as const
const IV_BYTES = 12
const KEY_BYTES = 32

export type EncryptedSecretBlob = {
  v: 1
  alg: typeof ALGO
  iv: string
  tag: string
  ct: string
}

/** Derive a stable 256-bit key from the configured master secret. */
export function deriveFileVaultKey(masterKey: string): Buffer {
  const trimmed = masterKey.trim()
  if (trimmed.length < 16) {
    throw new Error(
      "Vault master key must be at least 16 characters (set VAULT_MASTER_KEY)"
    )
  }
  return createHash("sha256")
    .update(`thatlad-file-vault:v1:${trimmed}`)
    .digest()
}

export function encryptSecret(
  plaintext: string,
  key: Buffer
): EncryptedSecretBlob {
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv(ALGO, key, iv)
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()
  return {
    v: 1,
    alg: ALGO,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ct: ciphertext.toString("base64"),
  }
}

export function decryptSecret(blob: EncryptedSecretBlob, key: Buffer): string {
  if (blob.v !== 1 || blob.alg !== ALGO) {
    throw new Error("Unsupported vault ciphertext format")
  }
  const decipher = createDecipheriv(ALGO, key, Buffer.from(blob.iv, "base64"))
  decipher.setAuthTag(Buffer.from(blob.tag, "base64"))
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(blob.ct, "base64")),
    decipher.final(),
  ])
  return plaintext.toString("utf8")
}

export function isEncryptedSecretBlob(
  value: unknown
): value is EncryptedSecretBlob {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false
  }
  const row = value as Record<string, unknown>
  return (
    row.v === 1 &&
    row.alg === ALGO &&
    typeof row.iv === "string" &&
    typeof row.tag === "string" &&
    typeof row.ct === "string"
  )
}

export function assertKeyLength(key: Buffer): void {
  if (key.length !== KEY_BYTES) {
    throw new Error("Vault encryption key must be 32 bytes")
  }
}
