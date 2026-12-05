export {
  createVaultModule,
  type CreateVaultModuleDeps,
  type VaultModule,
} from "./composition"
export { VaultController } from "./controller/vault-controller"
export { FileSecretVault } from "./dao/file-secret-vault"
export type { ISecretStore } from "./ports/secret-store"
export type {
  IVaultEntryDao,
  VaultEntryRecord,
  VaultEnvironment,
} from "./ports/vault-entry-dao"
