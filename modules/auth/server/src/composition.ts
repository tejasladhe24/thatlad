import type { AppAuthDb, ConsoleDb } from "@thatlad/platform-db"

import { AuthController } from "./controller/auth-controller"
import { DrizzleOrganizationDao } from "./dao/drizzle-organization-dao"
import { DrizzleProjectDao } from "./dao/drizzle-project-dao"
import { DrizzleWorkspaceDao } from "./dao/drizzle-workspace-dao"
import { AuthManager } from "./manager/auth-manager"
import { OrganizationService } from "./service/organization-service"
import { ProjectService } from "./service/project-service"
import { WorkspaceService } from "./service/workspace-service"

export interface AuthModule {
  controller: AuthController
  manager: AuthManager
}

export interface CreateAuthModuleDeps {
  consoleDb: ConsoleDb
  appAuthDb: AppAuthDb
}

/** Composition root — the only place that constructs concrete DAOs. */
export function createAuthModule(deps: CreateAuthModuleDeps): AuthModule {
  const organizationDao = new DrizzleOrganizationDao(deps.consoleDb)
  const projectDao = new DrizzleProjectDao(deps.consoleDb)
  const workspaceDao = new DrizzleWorkspaceDao(deps.appAuthDb)

  const organizationService = new OrganizationService(organizationDao)
  const projectService = new ProjectService(projectDao)
  const workspaceService = new WorkspaceService(workspaceDao)
  const manager = new AuthManager(
    organizationService,
    projectService,
    workspaceService
  )
  const controller = new AuthController(manager)

  return { controller, manager }
}
