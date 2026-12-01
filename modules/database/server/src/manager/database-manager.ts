import type { ConnectionRecord } from "../ports/connection-dao"
import type { ConnectionService } from "../service/connection-service"

export class DatabaseManager {
  constructor(private readonly connectionService: ConnectionService) {}

  listConnections(projectId: string): Promise<ConnectionRecord[]> {
    return this.connectionService.listConnections(projectId)
  }
}
