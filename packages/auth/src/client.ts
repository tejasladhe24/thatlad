import type {
  AppUser,
  AuthClientOptions,
  Organization,
  Workspace,
} from "./types.ts"

export interface IAuthClient {
  getOrganization(organizationId: string): Promise<Organization>
  listWorkspaces(projectId: string): Promise<Workspace[]>
  getAppUser(userId: string): Promise<AppUser>
}

/**
 * Typed HTTP client for `modules/auth`.
 * Methods throw until the platform API is implemented (Phase 1–2).
 */
export class AuthClient implements IAuthClient {
  private readonly platformUrl: string
  private readonly projectToken: string | undefined
  private readonly consoleSessionToken: string | undefined

  constructor(options: AuthClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
    this.consoleSessionToken = options.consoleSessionToken
  }

  async getOrganization(_organizationId: string): Promise<Organization> {
    throw new Error(
      "AuthClient.getOrganization: platform API not implemented yet"
    )
  }

  async listWorkspaces(_projectId: string): Promise<Workspace[]> {
    throw new Error(
      "AuthClient.listWorkspaces: platform API not implemented yet"
    )
  }

  async getAppUser(_userId: string): Promise<AppUser> {
    throw new Error("AuthClient.getAppUser: platform API not implemented yet")
  }

  protected authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/json",
    }
    if (this.consoleSessionToken) {
      headers.authorization = `Bearer ${this.consoleSessionToken}`
    } else if (this.projectToken) {
      headers.authorization = `Bearer ${this.projectToken}`
    }
    return headers
  }

  protected url(path: string): string {
    return `${this.platformUrl}${path.startsWith("/") ? path : `/${path}`}`
  }
}
