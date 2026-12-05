import type { AppAuthDb, ConsoleDb } from "@thatlad/platform-db"

import { createConsoleAuth, type ConsoleAuth } from "./console-auth"
import { AuthController } from "./controller/auth-controller"
import { PermissionGroupController } from "./controller/permission-group-controller"
import { DrizzleOrganizationDao } from "./dao/drizzle-organization-dao"
import { DrizzlePermissionGroupDao } from "./dao/drizzle-permission-group-dao"
import { DrizzleProjectDao } from "./dao/drizzle-project-dao"
import { DrizzleWorkspaceDao } from "./dao/drizzle-workspace-dao"
import { AuthManager } from "./manager/auth-manager"
import { PermissionGroupManager } from "./manager/permission-group-manager"
import type { IConsoleSessionResolver } from "./ports/console-session"
import { ConsoleAuthzService } from "./service/console-authz-service"
import { OrganizationService } from "./service/organization-service"
import { PermissionGroupService } from "./service/permission-group-service"
import { ProjectService } from "./service/project-service"
import { WorkspaceService } from "./service/workspace-service"

export interface AuthModule {
  controller: AuthController
  permissionGroupController: PermissionGroupController
  manager: AuthManager
  consoleAuthz: ConsoleAuthzService
  consoleAuth: ConsoleAuth
  sessionResolver: IConsoleSessionResolver
  authHandler: (request: Request) => Promise<Response>
}

export interface CreateAuthModuleDeps {
  consoleDb: ConsoleDb
  appAuthDb: AppAuthDb
  betterAuthSecret: string
  betterAuthBaseURL: string
  trustedOrigins?: string[]
}

/** Composition root — the only place that constructs concrete DAOs / better-auth. */
export function createAuthModule(deps: CreateAuthModuleDeps): AuthModule {
  const organizationDao = new DrizzleOrganizationDao(deps.consoleDb)
  const projectDao = new DrizzleProjectDao(deps.consoleDb)
  const workspaceDao = new DrizzleWorkspaceDao(deps.appAuthDb)
  const permissionGroupDao = new DrizzlePermissionGroupDao(deps.consoleDb)

  const organizationService = new OrganizationService(organizationDao)
  const projectService = new ProjectService(projectDao)
  const workspaceService = new WorkspaceService(workspaceDao)
  const permissionGroupService = new PermissionGroupService(
    permissionGroupDao,
    organizationDao
  )
  const consoleAuthz = new ConsoleAuthzService(
    organizationDao,
    permissionGroupDao
  )
  const manager = new AuthManager(
    organizationService,
    projectService,
    workspaceService,
    consoleAuthz,
    permissionGroupService
  )
  const permissionGroupManager = new PermissionGroupManager(
    permissionGroupService,
    consoleAuthz
  )
  const controller = new AuthController(manager)
  const permissionGroupController = new PermissionGroupController(
    permissionGroupManager
  )

  const { auth, sessionResolver, handler } = createConsoleAuth({
    consoleDb: deps.consoleDb,
    secret: deps.betterAuthSecret,
    baseURL: deps.betterAuthBaseURL,
    trustedOrigins: deps.trustedOrigins,
  })

  return {
    controller,
    permissionGroupController,
    manager,
    consoleAuthz,
    consoleAuth: auth,
    sessionResolver,
    authHandler: handler,
  }
}
