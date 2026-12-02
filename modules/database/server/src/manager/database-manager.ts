import type { ConnectionRecord } from "../ports/connection-dao"
import type {
  ConnectionService,
  RegisterConnectionInput,
} from "../service/connection-service"

export class DatabaseManager {
  constructor(private readonly connectionService: ConnectionService) {}

  listConnections(projectId: string): Promise<ConnectionRecord[]> {
    return this.connectionService.listConnections(projectId)
  }

  getConnection(id: string): Promise<ConnectionRecord | null> {
    return this.connectionService.getConnection(id)
  }

  registerConnection(
    input: RegisterConnectionInput
  ): Promise<ConnectionRecord> {
    return this.connectionService.register(input)
  }

  resolveConnectionUrl(id: string): Promise<string | null> {
    return this.connectionService.resolveConnectionUrl(id)
  }
}
