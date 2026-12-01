import type { OrganizationEntity } from "../domain/organization.ts"
import type { ProjectEntity } from "../domain/project.ts"
import type { WorkspaceEntity } from "../domain/workspace.ts"
import type { OrganizationService } from "../service/organization-service.ts"
import { type CreateOrganizationInput } from "../service/organization-service.ts"
import type { ProjectService } from "../service/project-service.ts"
import { type CreateProjectInput } from "../service/project-service.ts"
import type { WorkspaceService } from "../service/workspace-service.ts"
import { type CreateWorkspaceInput } from "../service/workspace-service.ts"

/**
 * Orchestrates Plane A (Organization / Project) and Plane B (Workspace) use cases.
 */
export class AuthManager {
  constructor(
    private readonly organizationService: OrganizationService,
    private readonly projectService: ProjectService,
    private readonly workspaceService: WorkspaceService
  ) {}

  createOrganization(
    input: CreateOrganizationInput
  ): Promise<OrganizationEntity> {
    return this.organizationService.createOrganization(input)
  }

  getOrganization(id: string): Promise<OrganizationEntity | null> {
    return this.organizationService.getOrganization(id)
  }

  listOrganizations(): Promise<OrganizationEntity[]> {
    return this.organizationService.listOrganizations()
  }

  createProject(input: CreateProjectInput): Promise<ProjectEntity> {
    return this.projectService.createProject(input)
  }

  listProjects(organizationId: string): Promise<ProjectEntity[]> {
    return this.projectService.listProjects(organizationId)
  }

  setProjectModules(
    projectId: string,
    modules: string[]
  ): Promise<ProjectEntity | null> {
    return this.projectService.setModules(projectId, modules)
  }

  createWorkspace(input: CreateWorkspaceInput): Promise<WorkspaceEntity> {
    return this.workspaceService.createWorkspace(input)
  }

  listWorkspaces(projectId: string): Promise<WorkspaceEntity[]> {
    return this.workspaceService.listWorkspaces(projectId)
  }
}
