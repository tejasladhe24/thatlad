import { DATABASE_ERROR_CODES } from "../constants/errors"
import type { ConnectionRecord } from "../ports/connection-dao"
import type { DatabaseManager } from "../manager/database-manager"

export interface JsonResult {
  status: number
  body: Record<string, unknown>
}

function serializeConnection(item: ConnectionRecord): Record<string, unknown> {
  return {
    id: item.id,
    projectId: item.projectId,
    label: item.label,
    connectionRef: item.connectionRef,
    engine: item.engine,
    createdAt: item.createdAt.toISOString(),
  }
}

export class DatabaseController {
  constructor(private readonly databaseManager: DatabaseManager) {}

  async listConnections(projectId: string): Promise<JsonResult> {
    const items = await this.databaseManager.listConnections(projectId)
    return {
      status: 200,
      body: {
        items: items.map(serializeConnection),
      },
    }
  }

  async getConnection(connectionId: string): Promise<JsonResult> {
    const item = await this.databaseManager.getConnection(connectionId)
    if (!item) {
      return {
        status: 404,
        body: { error: DATABASE_ERROR_CODES.CONNECTION_NOT_FOUND },
      }
    }
    return {
      status: 200,
      body: serializeConnection(item),
    }
  }

  async registerConnection(input: {
    projectId: string
    label?: string
    connectionRef?: string
    engine?: "postgres"
  }): Promise<JsonResult> {
    if (!input.label?.trim() || !input.connectionRef?.trim()) {
      return {
        status: 400,
        body: { error: DATABASE_ERROR_CODES.INVALID_INPUT },
      }
    }

    const item = await this.databaseManager.registerConnection({
      projectId: input.projectId,
      label: input.label.trim(),
      connectionRef: input.connectionRef.trim(),
      engine: input.engine,
    })

    return {
      status: 201,
      body: serializeConnection(item),
    }
  }
}
