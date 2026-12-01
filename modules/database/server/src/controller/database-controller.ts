import type { DatabaseManager } from "../manager/database-manager.ts"

export class DatabaseController {
  constructor(private readonly databaseManager: DatabaseManager) {}

  async listConnections(projectId: string): Promise<{
    status: number
    body: Record<string, unknown>
  }> {
    const items = await this.databaseManager.listConnections(projectId)
    return {
      status: 200,
      body: {
        items: items.map((item) => ({
          id: item.id,
          projectId: item.projectId,
          label: item.label,
          connectionRef: item.connectionRef,
          engine: item.engine,
          createdAt: item.createdAt.toISOString(),
        })),
      },
    }
  }
}
