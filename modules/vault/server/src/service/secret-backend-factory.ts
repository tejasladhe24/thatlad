import {
  AwsSecretsManagerBackend,
  CloudflareSecretsBackend,
  FileSecretBackend,
  GcpSecretManagerBackend,
  HashicorpVaultBackend,
  type VaultBackendId,
  type VaultSecretBackend,
} from "@thatlad/vault/backends"

import type {
  IProjectVaultDao,
  ProjectVaultBackendConfig,
} from "../ports/project-vault-dao"
import type { ISecretBackendResolver } from "../ports/secret-backend-resolver"

export type SecretBackendFactoryDeps = {
  projectVaultDao: IProjectVaultDao
  /** Default encrypted file store path for `file` backends. */
  defaultStorePath: string
  /** Default AES master key for `file` backends. */
  defaultMasterKey: string
}

/**
 * Composition-only factory — maps ProjectVault.backendId → concrete backend.
 */
export class SecretBackendFactory implements ISecretBackendResolver {
  constructor(private readonly deps: SecretBackendFactoryDeps) {}

  async forProject(projectId: string): Promise<VaultSecretBackend> {
    const vault = await this.deps.projectVaultDao.findByProjectId(projectId)
    if (!vault) {
      throw new Error(`VAULT_NOT_FOUND:${projectId}`)
    }
    return this.build(vault.backendId, vault.backendConfig)
  }

  build(
    backendId: VaultBackendId,
    backendConfig: ProjectVaultBackendConfig = {}
  ): VaultSecretBackend {
    switch (backendId) {
      case "file": {
        const storePath =
          typeof backendConfig.storePath === "string" &&
          backendConfig.storePath.trim()
            ? backendConfig.storePath.trim()
            : this.deps.defaultStorePath
        const masterKey =
          typeof backendConfig.masterKey === "string" &&
          backendConfig.masterKey.trim()
            ? backendConfig.masterKey.trim()
            : this.deps.defaultMasterKey
        return new FileSecretBackend({ storePath, masterKey })
      }
      case "aws-secrets-manager":
        return new AwsSecretsManagerBackend({
          region:
            typeof backendConfig.region === "string"
              ? backendConfig.region
              : undefined,
          kmsKeyId:
            typeof backendConfig.kmsKeyId === "string"
              ? backendConfig.kmsKeyId
              : undefined,
        })
      case "gcp-secret-manager":
        return new GcpSecretManagerBackend({
          projectId:
            typeof backendConfig.projectId === "string"
              ? backendConfig.projectId
              : undefined,
        })
      case "cloudflare-secrets":
        return new CloudflareSecretsBackend({
          accountId:
            typeof backendConfig.accountId === "string"
              ? backendConfig.accountId
              : undefined,
          binding:
            typeof backendConfig.binding === "string"
              ? backendConfig.binding
              : undefined,
        })
      case "hashicorp-vault":
        return new HashicorpVaultBackend({
          address:
            typeof backendConfig.address === "string"
              ? backendConfig.address
              : undefined,
          namespace:
            typeof backendConfig.namespace === "string"
              ? backendConfig.namespace
              : undefined,
          mountPath:
            typeof backendConfig.mountPath === "string"
              ? backendConfig.mountPath
              : undefined,
        })
      default: {
        const _exhaustive: never = backendId
        throw new Error(`Unknown vault backend: ${_exhaustive}`)
      }
    }
  }
}
