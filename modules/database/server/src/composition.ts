import { DatabaseController } from "./controller/database-controller.ts"
import { MemoryConnectionDao } from "./dao/memory-connection-dao.ts"
import { DatabaseManager } from "./manager/database-manager.ts"
import { ConnectionService } from "./service/connection-service.ts"

export function createDatabaseModule() {
  const connectionDao = new MemoryConnectionDao()
  const connectionService = new ConnectionService(connectionDao)
  const manager = new DatabaseManager(connectionService)
  const controller = new DatabaseController(manager)
  return { controller, manager }
}
