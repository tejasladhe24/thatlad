import { AuthClient, type Organization, type Project } from "@thatlad/auth"

/** @deprecated Prefer `Organization` from `@thatlad/auth`. */
export type OrganizationDto = Organization

/** @deprecated Prefer `Project` from `@thatlad/auth`. */
export type ProjectDto = Project

/**
 * Console-facing facade over `@thatlad/auth` for org / project surfaces.
 */
export class PlatformClient {
  private readonly auth: AuthClient

  constructor(baseUrl: string) {
    this.auth = new AuthClient({ platformUrl: baseUrl })
  }

  listOrganizations(): Promise<{ items: OrganizationDto[] }> {
    return this.auth.listOrganizations()
  }

  createOrganization(input: {
    name: string
    ownerConsoleUserId: string
  }): Promise<OrganizationDto> {
    return this.auth.createOrganization(input)
  }

  listProjects(organizationId: string): Promise<{ items: ProjectDto[] }> {
    return this.auth.listProjects(organizationId)
  }

  createProject(input: {
    organizationId: string
    name: string
    modules?: string[]
  }): Promise<ProjectDto> {
    return this.auth.createProject(input)
  }

  setProjectModules(projectId: string, modules: string[]): Promise<ProjectDto> {
    return this.auth.setProjectModules(projectId, modules)
  }
}
