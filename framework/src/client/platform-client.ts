import type { OrgRole } from "@thatlad/config"
import {
  AuthClient,
  type Organization,
  type OrganizationMember,
  type Project,
} from "@thatlad/auth"

/** @deprecated Prefer `Organization` from `@thatlad/auth`. */
export type OrganizationDto = Organization

/** @deprecated Prefer `Project` from `@thatlad/auth`. */
export type ProjectDto = Project

/** @deprecated Prefer `OrganizationMember` from `@thatlad/auth`. */
export type OrganizationMemberDto = OrganizationMember

export type { OrganizationMember }

export interface PlatformClientOptions {
  /** Relative or absolute platform API base (empty = same origin / Vite proxy). */
  baseUrl?: string
  /** Cookie header for Node / smoke callers */
  cookie?: string
  /** Bearer console session override */
  consoleSessionToken?: string
}

/**
 * Console-facing facade over `@thatlad/auth` for org / project / member surfaces.
 */
export class PlatformClient {
  private readonly auth: AuthClient

  constructor(baseUrlOrOptions: string | PlatformClientOptions = "") {
    const options =
      typeof baseUrlOrOptions === "string"
        ? { baseUrl: baseUrlOrOptions }
        : baseUrlOrOptions

    this.auth = new AuthClient({
      platformUrl: options.baseUrl ?? "",
      cookie: options.cookie,
      consoleSessionToken: options.consoleSessionToken,
    })
  }

  listOrganizations(): Promise<{ items: OrganizationDto[] }> {
    return this.auth.listOrganizations()
  }

  createOrganization(input: { name: string }): Promise<OrganizationDto> {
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

  listMembers(
    organizationId: string
  ): Promise<{ items: OrganizationMember[] }> {
    return this.auth.listMembers(organizationId)
  }

  inviteMember(
    organizationId: string,
    input: { consoleUserId: string; role: OrgRole }
  ): Promise<OrganizationMember> {
    return this.auth.inviteMember(organizationId, input)
  }

  updateMember(
    organizationId: string,
    memberId: string,
    input: { role: OrgRole }
  ): Promise<OrganizationMember> {
    return this.auth.updateMember(organizationId, memberId, input)
  }

  removeMember(
    organizationId: string,
    memberId: string
  ): Promise<{ ok: true }> {
    return this.auth.removeMember(organizationId, memberId)
  }
}
