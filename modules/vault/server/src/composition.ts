import { VaultController } from "./controller/vault-controller"
import { FileProjectVaultDao } from "./dao/file-project-vault-dao"
import { FileSecretVault } from "./dao/file-secret-vault"
import { FileVaultEntryDao } from "./dao/file-vault-entry-dao"
import { VaultManager } from "./manager/vault-manager"
import type { IEnvironmentValidator } from "./ports/environment-validator"
import { ProjectVaultService } from "./service/project-vault-service"
import { SecretBackendFactory } from "./service/secret-backend-factory"
import { VaultEntryService } from "./service/vault-entry-service"

export interface VaultModule {
  /** Default file backend for Database BYO connection secrets. */
  secretVault: FileSecretVault
  controller: VaultController
  manager: VaultManager
}

export interface CreateVaultModuleDeps {
  /** Absolute or cwd-relative path for the encrypted secret stub store. */
  storePath: string
  /**
   * Master secret for AES-256-GCM (prefer `VAULT_MASTER_KEY`).
   * Gateway may fall back to `BETTER_AUTH_SECRET` for local-dev only.
   */
  masterKey: string
  /** Validates Vault entry environment ids against Environments records. */
  environmentValidator: IEnvironmentValidator
  /**
   * Absolute or cwd-relative path for vault entry metadata.
   * Defaults to a sibling `vault-entries-stub.json` next to `storePath`.
   */
  entriesStorePath?: string
  /**
   * Absolute or cwd-relative path for ProjectVault registry.
   * Defaults to a sibling `project-vaults-stub.json` next to `storePath`.
   */
  projectVaultsStorePath?: string
}

function defaultEntriesStorePath(storePath: string): string {
  if (storePath.endsWith("vault-stub.json")) {
    return storePath.replace(/vault-stub\.json$/, "vault-entries-stub.json")
  }
  return `${storePath}.entries.json`
}

function defaultProjectVaultsStorePath(storePath: string): string {
  if (storePath.endsWith("vault-stub.json")) {
    return storePath.replace(/vault-stub\.json$/, "project-vaults-stub.json")
  }
  return `${storePath}.project-vaults.json`
}

/** Composition root — the only place that constructs vault stub concretes. */
export function createVaultModule(deps: CreateVaultModuleDeps): VaultModule {
  const secretVault = new FileSecretVault(deps.storePath, deps.masterKey)
  const entryDao = new FileVaultEntryDao(
    deps.entriesStorePath ?? defaultEntriesStorePath(deps.storePath)
  )
  const projectVaultDao = new FileProjectVaultDao(
    deps.projectVaultsStorePath ?? defaultProjectVaultsStorePath(deps.storePath)
  )
  const backendResolver = new SecretBackendFactory({
    projectVaultDao,
    defaultStorePath: deps.storePath,
    defaultMasterKey: deps.masterKey,
  })
  const vaultEntryService = new VaultEntryService(
    entryDao,
    projectVaultDao,
    backendResolver
  )
  const projectVaultService = new ProjectVaultService(
    projectVaultDao,
    entryDao,
    backendResolver
  )
  const manager = new VaultManager(vaultEntryService, projectVaultService)
  const controller = new VaultController(manager, deps.environmentValidator)
  return { secretVault, controller, manager }
}
