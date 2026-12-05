import type { ConsoleDb } from "@thatlad/platform-db"

import { EnvironmentController } from "./controller/environment-controller"
import { DrizzleEnvironmentDao } from "./dao/drizzle-environment-dao"
import { EnvironmentManager } from "./manager/environment-manager"
import type { IEnvironmentValidator } from "./ports/environment-dao"
import { EnvironmentService } from "./service/environment-service"

export interface EnvironmentsModule {
  controller: EnvironmentController
  manager: EnvironmentManager
  /** Inject into Vault so create/update can reject unknown environment ids. */
  validator: IEnvironmentValidator
}

export interface CreateEnvironmentsModuleDeps {
  consoleDb: ConsoleDb
}

/** Composition root — the only place that constructs concrete DAOs. */
export function createEnvironmentsModule(
  deps: CreateEnvironmentsModuleDeps
): EnvironmentsModule {
  const environmentDao = new DrizzleEnvironmentDao(deps.consoleDb)
  const environmentService = new EnvironmentService(environmentDao)
  const manager = new EnvironmentManager(environmentService)
  const controller = new EnvironmentController(manager)
  return {
    controller,
    manager,
    validator: environmentService,
  }
}
