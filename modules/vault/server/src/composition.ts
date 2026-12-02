import { FileSecretVault } from "./dao/file-secret-vault"

export interface VaultModule {
  secretVault: FileSecretVault
}

export interface CreateVaultModuleDeps {
  /** Absolute or cwd-relative path for the JSON stub store. */
  storePath: string
}

/** Composition root — the only place that constructs the vault stub. */
export function createVaultModule(deps: CreateVaultModuleDeps): VaultModule {
  const secretVault = new FileSecretVault(deps.storePath)
  return { secretVault }
}
