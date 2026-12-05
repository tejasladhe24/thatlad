import type { VaultBackendId } from "./types"
import { VaultSecretBackend } from "./vault-secret-backend"

export type AwsSecretsManagerBackendOptions = {
  region?: string
  /** Optional KMS key id/arn for envelope encryption. */
  kmsKeyId?: string
}

/** AWS Secrets Manager (+ optional KMS) adapter stub. */
export class AwsSecretsManagerBackend extends VaultSecretBackend {
  readonly id: VaultBackendId = "aws-secrets-manager"

  constructor(private readonly options: AwsSecretsManagerBackendOptions = {}) {
    super()
  }

  storeSecret(_secret: string): Promise<string> {
    void this.options
    return Promise.reject(
      new Error("AwsSecretsManagerBackend stub — not implemented yet")
    )
  }

  resolveSecret(_ref: string): Promise<string | null> {
    return Promise.reject(
      new Error("AwsSecretsManagerBackend stub — not implemented yet")
    )
  }
}
