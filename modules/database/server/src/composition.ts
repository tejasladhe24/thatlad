import { DatabaseController } from "./controller/database-controller"
import { MemoryConnectionDao } from "./dao/memory-connection-dao"
import { DatabaseManager } from "./manager/database-manager"
import { ConnectionService } from "./service/connection-service"

export function createDatabaseModule() {
  const connectionDao = new MemoryConnectionDao()
  const connectionService = new ConnectionService(connectionDao)
  const manager = new DatabaseManager(connectionService)
  const controller = new DatabaseController(manager)
  return { controller, manager }
}
