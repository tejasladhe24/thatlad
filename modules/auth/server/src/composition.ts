import { AuthController } from "./controller/auth-controller.ts"
import { MemoryOrganizationDao } from "./dao/memory-organization-dao.ts"
import { MemoryProjectDao } from "./dao/memory-project-dao.ts"
import { MemoryWorkspaceDao } from "./dao/memory-workspace-dao.ts"
import { AuthManager } from "./manager/auth-manager.ts"
import { OrganizationService } from "./service/organization-service.ts"
import { ProjectService } from "./service/project-service.ts"
import { WorkspaceService } from "./service/workspace-service.ts"

export interface AuthModule {
  controller: AuthController
  manager: AuthManager
}

/** Composition root — the only place that constructs concrete DAOs. */
export function createAuthModule(): AuthModule {
  const organizationDao = new MemoryOrganizationDao()
  const projectDao = new MemoryProjectDao()
  const workspaceDao = new MemoryWorkspaceDao()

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
