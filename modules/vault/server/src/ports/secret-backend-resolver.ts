import type { VaultBackendId } from "@thatlad/vault/backends"
import type { VaultSecretBackend } from "@thatlad/vault/backends"

import type { ProjectVaultBackendConfig } from "./project-vault-dao"

/** Resolves the secret backend for a Project’s vault (composition-wired). */
export interface ISecretBackendResolver {
  forProject(projectId: string): Promise<VaultSecretBackend>
  build(
    backendId: VaultBackendId,
    backendConfig?: ProjectVaultBackendConfig
  ): VaultSecretBackend
}
