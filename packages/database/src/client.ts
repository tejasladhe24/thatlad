import type { DatabaseClientOptions, DatabaseConnectionRef } from "./types.ts"

export interface IDatabaseClient {
  listConnections(projectId: string): Promise<DatabaseConnectionRef[]>
  getConnection(connectionId: string): Promise<DatabaseConnectionRef>
}

/** Typed HTTP client for BYO database connection management (not a query driver). */
export class DatabaseClient implements IDatabaseClient {
  private readonly platformUrl: string
  private readonly projectToken: string

  constructor(options: DatabaseClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
  }

  async listConnections(_projectId: string): Promise<DatabaseConnectionRef[]> {
    throw new Error(
      "DatabaseClient.listConnections: platform API not implemented yet"
    )
  }

  async getConnection(_connectionId: string): Promise<DatabaseConnectionRef> {
    throw new Error(
      "DatabaseClient.getConnection: platform API not implemented yet"
    )
  }

  protected authHeaders(): Record<string, string> {
    return {
      accept: "application/json",
      authorization: `Bearer ${this.projectToken}`,
    }
  }

  protected url(path: string): string {
    return `${this.platformUrl}${path.startsWith("/") ? path : `/${path}`}`
  }
}
