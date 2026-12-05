import type { AppAuthDb, ConsoleDb } from "@thatlad/platform-db"

import { createConsoleAuth, type ConsoleAuth } from "./console-auth"
import { AuthController } from "./controller/auth-controller"
import { DrizzleOrganizationDao } from "./dao/drizzle-organization-dao"
import { DrizzleProjectDao } from "./dao/drizzle-project-dao"
import { DrizzleWorkspaceDao } from "./dao/drizzle-workspace-dao"
import { AuthManager } from "./manager/auth-manager"
import type { IConsoleSessionResolver } from "./ports/console-session"
import { ConsoleAuthzService } from "./service/console-authz-service"
import { OrganizationService } from "./service/organization-service"
import { ProjectService } from "./service/project-service"
import { WorkspaceService } from "./service/workspace-service"

export interface AuthModule {
  controller: AuthController
  manager: AuthManager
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

  const organizationService = new OrganizationService(organizationDao)
  const projectService = new ProjectService(projectDao)
  const workspaceService = new WorkspaceService(workspaceDao)
  const consoleAuthz = new ConsoleAuthzService(organizationDao)
  const manager = new AuthManager(
    organizationService,
    projectService,
    workspaceService,
    consoleAuthz
  )
  const controller = new AuthController(manager)

  const { auth, sessionResolver, handler } = createConsoleAuth({
    consoleDb: deps.consoleDb,
    secret: deps.betterAuthSecret,
    baseURL: deps.betterAuthBaseURL,
    trustedOrigins: deps.trustedOrigins,
  })

  return {
    controller,
    manager,
    consoleAuth: auth,
    sessionResolver,
    authHandler: handler,
  }
}
