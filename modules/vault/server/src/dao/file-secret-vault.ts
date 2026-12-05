import { FileSecretBackend } from "@thatlad/vault/backends"

/**
 * Local-dev vault DAO — delegates to encrypted `FileSecretBackend`
 * (AES-256-GCM at rest, file mode 0600). Not for production KMS.
 */
export class FileSecretVault {
  private readonly backend: FileSecretBackend

  constructor(storePath: string, masterKey: string) {
    this.backend = new FileSecretBackend({ storePath, masterKey })
  }

  storeSecret(secret: string): Promise<string> {
    return this.backend.storeSecret(secret)
  }

  resolveSecret(ref: string): Promise<string | null> {
    return this.backend.resolveSecret(ref)
  }
}
