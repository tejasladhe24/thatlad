import type {
  DatabaseClientOptions,
  DatabaseConnectionRef,
  RegisterConnectionInput,
  ResolvedConnectionUrl,
} from "./types"

export interface IDatabaseClient {
  listConnections(
    projectId: string
  ): Promise<{ items: DatabaseConnectionRef[] }>
  registerConnection(
    input: RegisterConnectionInput
  ): Promise<DatabaseConnectionRef>
  getConnection(connectionId: string): Promise<DatabaseConnectionRef>
  resolveConnectionUrl(connectionId: string): Promise<ResolvedConnectionUrl>
}

/** Typed HTTP client for BYO database connection management (not a query driver). */
export class DatabaseClient implements IDatabaseClient {
  private readonly platformUrl: string
  private readonly projectToken: string | undefined
  private readonly consoleSessionToken: string | undefined
  private readonly cookie: string | undefined

  constructor(options: DatabaseClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
    this.consoleSessionToken = options.consoleSessionToken
    this.cookie = options.cookie
  }

  listConnections(
    projectId: string
  ): Promise<{ items: DatabaseConnectionRef[] }> {
    return this.request(`/api/platform/projects/${projectId}/connections`)
  }

  registerConnection(
    input: RegisterConnectionInput
  ): Promise<DatabaseConnectionRef> {
    return this.request(
      `/api/platform/projects/${input.projectId}/connections`,
      {
        method: "POST",
        body: JSON.stringify({
          label: input.label,
          connectionUrl: input.connectionUrl,
          engine: input.engine,
        }),
      }
    )
  }

  getConnection(connectionId: string): Promise<DatabaseConnectionRef> {
    return this.request(`/api/platform/connections/${connectionId}`)
  }

  resolveConnectionUrl(connectionId: string): Promise<ResolvedConnectionUrl> {
    return this.request(`/api/platform/connections/${connectionId}/secret`)
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(this.url(path), {
      ...init,
      credentials: "include",
      headers: {
        ...this.authHeaders(),
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    })
    const body = (await response.json()) as T & { error?: string }
    if (!response.ok) {
      throw new Error(body.error ?? `Request failed: ${response.status}`)
    }
    return body
  }

  protected authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/json",
    }
    if (this.cookie) {
      headers.cookie = this.cookie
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
