import type { ConsoleDb } from "@thatlad/platform-db"

import { DatabaseController } from "./controller/database-controller"
import { DrizzleConnectionDao } from "./dao/drizzle-connection-dao"
import { DatabaseManager } from "./manager/database-manager"
import type { ISecretVault } from "./ports/secret-vault"
import { ConnectionService } from "./service/connection-service"

export interface DatabaseModule {
  controller: DatabaseController
  manager: DatabaseManager
}

export interface CreateDatabaseModuleDeps {
  consoleDb: ConsoleDb
  secretVault: ISecretVault
}

/** Composition root — the only place that constructs concrete DAOs. */
export function createDatabaseModule(
  deps: CreateDatabaseModuleDeps
): DatabaseModule {
  const connectionDao = new DrizzleConnectionDao(deps.consoleDb)
  const connectionService = new ConnectionService(
    connectionDao,
    deps.secretVault
  )
  const manager = new DatabaseManager(connectionService)
  const controller = new DatabaseController(manager)
  return { controller, manager }
}
