import type { ProjectVaultListResponse } from "./project-vault-list-response"
import type { ProjectVaultResponse } from "./project-vault-response"
import type { VaultEntryListResponse } from "./vault-entry-list-response"
import type { VaultEntryResponse } from "./vault-entry-response"
import { VaultErrorResponse } from "./vault-error-response"

export type VaultHttpResultBody = Record<string, unknown>

/**
 * Controller → gateway HTTP result. `body` is always a plain JSON object
 * (via response `toJSON()`), suitable for `Response.json`.
 */
export class VaultHttpResult {
  private constructor(
    readonly status: number,
    readonly body: VaultHttpResultBody
  ) {}

  static ok(entry: VaultEntryResponse): VaultHttpResult {
    return new VaultHttpResult(200, { ...entry.toJSON() })
  }

  static created(entry: VaultEntryResponse): VaultHttpResult {
    return new VaultHttpResult(201, { ...entry.toJSON() })
  }

  static list(list: VaultEntryListResponse): VaultHttpResult {
    return new VaultHttpResult(200, { ...list.toJSON() })
  }

  static okVault(vault: ProjectVaultResponse): VaultHttpResult {
    return new VaultHttpResult(200, { ...vault.toJSON() })
  }

  static createdVault(vault: ProjectVaultResponse): VaultHttpResult {
    return new VaultHttpResult(201, { ...vault.toJSON() })
  }

  static listVaults(list: ProjectVaultListResponse): VaultHttpResult {
    return new VaultHttpResult(200, { ...list.toJSON() })
  }

  static badRequest(error: string): VaultHttpResult {
    return new VaultHttpResult(400, {
      ...new VaultErrorResponse(error).toJSON(),
    })
  }

  static notFound(error: string): VaultHttpResult {
    return new VaultHttpResult(404, {
      ...new VaultErrorResponse(error).toJSON(),
    })
  }

  static conflict(error: string): VaultHttpResult {
    return new VaultHttpResult(409, {
      ...new VaultErrorResponse(error).toJSON(),
    })
  }

  static notImplemented(error: string): VaultHttpResult {
    return new VaultHttpResult(501, {
      ...new VaultErrorResponse(error).toJSON(),
    })
  }
}
