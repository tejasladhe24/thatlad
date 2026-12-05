import type { OrgRole } from "@thatlad/config"
import {
  AuthClient,
  type Organization,
  type OrganizationMember,
  type PermissionGroup,
  type Project,
} from "@thatlad/auth"

export type { Organization, OrganizationMember, PermissionGroup, Project }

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

  listOrganizations(): Promise<{ items: Organization[] }> {
    return this.auth.listOrganizations()
  }

  createOrganization(input: { name: string }): Promise<Organization> {
    return this.auth.createOrganization(input)
  }

  listProjects(organizationId: string): Promise<{ items: Project[] }> {
    return this.auth.listProjects(organizationId)
  }

  createProject(input: {
    organizationId: string
    name: string
    modules?: string[]
  }): Promise<Project> {
    return this.auth.createProject(input)
  }

  setProjectModules(projectId: string, modules: string[]): Promise<Project> {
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

  listPermissionGroups(
    organizationId: string
  ): Promise<{ items: PermissionGroup[] }> {
    return this.auth.listPermissionGroups(organizationId)
  }

  getPermissionGroup(
    organizationId: string,
    groupId: string
  ): Promise<PermissionGroup> {
    return this.auth.getPermissionGroup(organizationId, groupId)
  }

  createPermissionGroup(
    organizationId: string,
    input: { name: string; description?: string | null }
  ): Promise<PermissionGroup> {
    return this.auth.createPermissionGroup(organizationId, input)
  }

  updatePermissionGroup(
    organizationId: string,
    groupId: string,
    input: { name?: string; description?: string | null }
  ): Promise<PermissionGroup> {
    return this.auth.updatePermissionGroup(organizationId, groupId, input)
  }

  deletePermissionGroup(
    organizationId: string,
    groupId: string
  ): Promise<{ ok: true }> {
    return this.auth.deletePermissionGroup(organizationId, groupId)
  }

  replacePermissionGroupPermissions(
    organizationId: string,
    groupId: string,
    permissions: string[]
  ): Promise<PermissionGroup> {
    return this.auth.replacePermissionGroupPermissions(
      organizationId,
      groupId,
      permissions
    )
  }

  addPermissionGroupMember(
    organizationId: string,
    groupId: string,
    consoleUserId: string
  ): Promise<PermissionGroup> {
    return this.auth.addPermissionGroupMember(
      organizationId,
      groupId,
      consoleUserId
    )
  }

  removePermissionGroupMember(
    organizationId: string,
    groupId: string,
    consoleUserId: string
  ): Promise<PermissionGroup> {
    return this.auth.removePermissionGroupMember(
      organizationId,
      groupId,
      consoleUserId
    )
  }

  getMyPermissions(organizationId: string): Promise<{ permissions: string[] }> {
    return this.auth.getMyPermissions(organizationId)
  }

  checkPermission(
    organizationId: string,
    permission: string
  ): Promise<{ allowed: boolean }> {
    return this.auth.checkPermission(organizationId, permission)
  }
}
