import type { ConnectionRecord } from "../ports/connection-dao.ts"
import type { ConnectionService } from "../service/connection-service.ts"

export class DatabaseManager {
  constructor(private readonly connectionService: ConnectionService) {}

  listConnections(projectId: string): Promise<ConnectionRecord[]> {
    return this.connectionService.listConnections(projectId)
  }
}
