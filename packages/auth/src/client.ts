import type { OrgRole, WorkspaceRole } from "@thatlad/config"

import type {
  AppUser,
  AuthClientOptions,
  Organization,
  OrganizationMember,
  PermissionGroup,
  Project,
  Workspace,
  WorkspaceMembership,
} from "./types"

export interface IAuthClient {
  listOrganizations(): Promise<{ items: Organization[] }>
  createOrganization(input: { name: string }): Promise<Organization>
  getOrganization(organizationId: string): Promise<Organization>

  listProjects(organizationId: string): Promise<{ items: Project[] }>
  createProject(input: {
    organizationId: string
    name: string
    modules?: string[]
  }): Promise<Project>
  setProjectModules(projectId: string, modules: string[]): Promise<Project>

  listMembers(organizationId: string): Promise<{ items: OrganizationMember[] }>
  inviteMember(
    organizationId: string,
    input: { consoleUserId: string; role: OrgRole }
  ): Promise<OrganizationMember>
  updateMember(
    organizationId: string,
    memberId: string,
    input: { role: OrgRole }
  ): Promise<OrganizationMember>
  removeMember(organizationId: string, memberId: string): Promise<{ ok: true }>

  listPermissionGroups(
    organizationId: string
  ): Promise<{ items: PermissionGroup[] }>
  getPermissionGroup(
    organizationId: string,
    groupId: string
  ): Promise<PermissionGroup>
  createPermissionGroup(
    organizationId: string,
    input: { name: string; description?: string | null }
  ): Promise<PermissionGroup>
  updatePermissionGroup(
    organizationId: string,
    groupId: string,
    input: { name?: string; description?: string | null }
  ): Promise<PermissionGroup>
  deletePermissionGroup(
    organizationId: string,
    groupId: string
  ): Promise<{ ok: true }>
  replacePermissionGroupPermissions(
    organizationId: string,
    groupId: string,
    permissions: string[]
  ): Promise<PermissionGroup>
  addPermissionGroupMember(
    organizationId: string,
    groupId: string,
    consoleUserId: string
  ): Promise<PermissionGroup>
  removePermissionGroupMember(
    organizationId: string,
    groupId: string,
    consoleUserId: string
  ): Promise<PermissionGroup>
  getMyPermissions(organizationId: string): Promise<{ permissions: string[] }>
  checkPermission(
    organizationId: string,
    permission: string
  ): Promise<{ allowed: boolean }>

  listWorkspaces(projectId: string): Promise<{ items: Workspace[] }>
  createWorkspace(input: {
    projectId: string
    name: string
    adminUserId: string
    role?: WorkspaceRole
  }): Promise<Workspace>
  getWorkspace(workspaceId: string): Promise<Workspace>
  updateWorkspace(
    workspaceId: string,
    input: { name: string }
  ): Promise<Workspace>
  deleteWorkspace(workspaceId: string): Promise<{ ok: true }>

  listMemberships(
    workspaceId: string
  ): Promise<{ items: WorkspaceMembership[] }>
  addMembership(
    workspaceId: string,
    input: { userId: string; role: WorkspaceRole }
  ): Promise<WorkspaceMembership>
  updateMembership(
    workspaceId: string,
    membershipId: string,
    input: { role: WorkspaceRole }
  ): Promise<WorkspaceMembership>
  removeMembership(
    workspaceId: string,
    membershipId: string
  ): Promise<{ ok: true }>

  getAppUser(userId: string): Promise<AppUser>
}

/**
 * Typed HTTP client for `modules/auth` platform routes.
 */
export class AuthClient implements IAuthClient {
  private readonly platformUrl: string
  private readonly projectToken: string | undefined
  private readonly consoleSessionToken: string | undefined
  private readonly cookie: string | undefined

  constructor(options: AuthClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
    this.consoleSessionToken = options.consoleSessionToken
    this.cookie = options.cookie
  }

  listOrganizations(): Promise<{ items: Organization[] }> {
    return this.request("/api/platform/organizations")
  }

  createOrganization(input: { name: string }): Promise<Organization> {
    return this.request("/api/platform/organizations", {
      method: "POST",
      body: JSON.stringify({ name: input.name }),
    })
  }

  getOrganization(organizationId: string): Promise<Organization> {
    return this.request(`/api/platform/organizations/${organizationId}`)
  }

  listProjects(organizationId: string): Promise<{ items: Project[] }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/projects`
    )
  }

  createProject(input: {
    organizationId: string
    name: string
    modules?: string[]
  }): Promise<Project> {
    return this.request(
      `/api/platform/organizations/${input.organizationId}/projects`,
      {
        method: "POST",
        body: JSON.stringify({
          name: input.name,
          modules: input.modules,
        }),
      }
    )
  }

  setProjectModules(projectId: string, modules: string[]): Promise<Project> {
    return this.request(`/api/platform/projects/${projectId}/modules`, {
      method: "PUT",
      body: JSON.stringify({ modules }),
    })
  }

  listMembers(
    organizationId: string
  ): Promise<{ items: OrganizationMember[] }> {
    return this.request(`/api/platform/organizations/${organizationId}/members`)
  }

  inviteMember(
    organizationId: string,
    input: { consoleUserId: string; role: OrgRole }
  ): Promise<OrganizationMember> {
    return this.request(
      `/api/platform/organizations/${organizationId}/members`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    )
  }

  updateMember(
    organizationId: string,
    memberId: string,
    input: { role: OrgRole }
  ): Promise<OrganizationMember> {
    return this.request(
      `/api/platform/organizations/${organizationId}/members/${memberId}`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      }
    )
  }

  removeMember(
    organizationId: string,
    memberId: string
  ): Promise<{ ok: true }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/members/${memberId}`,
      { method: "DELETE" }
    )
  }

  listPermissionGroups(
    organizationId: string
  ): Promise<{ items: PermissionGroup[] }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups`
    )
  }

  getPermissionGroup(
    organizationId: string,
    groupId: string
  ): Promise<PermissionGroup> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups/${groupId}`
    )
  }

  createPermissionGroup(
    organizationId: string,
    input: { name: string; description?: string | null }
  ): Promise<PermissionGroup> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    )
  }

  updatePermissionGroup(
    organizationId: string,
    groupId: string,
    input: { name?: string; description?: string | null }
  ): Promise<PermissionGroup> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups/${groupId}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    )
  }

  deletePermissionGroup(
    organizationId: string,
    groupId: string
  ): Promise<{ ok: true }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups/${groupId}`,
      { method: "DELETE" }
    )
  }

  replacePermissionGroupPermissions(
    organizationId: string,
    groupId: string,
    permissions: string[]
  ): Promise<PermissionGroup> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups/${groupId}/permissions`,
      {
        method: "PUT",
        body: JSON.stringify({ permissions }),
      }
    )
  }

  addPermissionGroupMember(
    organizationId: string,
    groupId: string,
    consoleUserId: string
  ): Promise<PermissionGroup> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups/${groupId}/members`,
      {
        method: "POST",
        body: JSON.stringify({ consoleUserId }),
      }
    )
  }

  removePermissionGroupMember(
    organizationId: string,
    groupId: string,
    consoleUserId: string
  ): Promise<PermissionGroup> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permission-groups/${groupId}/members/${consoleUserId}`,
      { method: "DELETE" }
    )
  }

  getMyPermissions(organizationId: string): Promise<{ permissions: string[] }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permissions/me`
    )
  }

  checkPermission(
    organizationId: string,
    permission: string
  ): Promise<{ allowed: boolean }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/permissions/check`,
      {
        method: "POST",
        body: JSON.stringify({ permission }),
      }
    )
  }

  listWorkspaces(projectId: string): Promise<{ items: Workspace[] }> {
    return this.request(`/api/platform/projects/${projectId}/workspaces`)
  }

  createWorkspace(input: {
    projectId: string
    name: string
    adminUserId: string
    role?: WorkspaceRole
  }): Promise<Workspace> {
    return this.request(
      `/api/platform/projects/${input.projectId}/workspaces`,
      {
        method: "POST",
        body: JSON.stringify({
          name: input.name,
          adminUserId: input.adminUserId,
          role: input.role,
        }),
      }
    )
  }

  getWorkspace(workspaceId: string): Promise<Workspace> {
    return this.request(`/api/platform/workspaces/${workspaceId}`)
  }

  updateWorkspace(
    workspaceId: string,
    input: { name: string }
  ): Promise<Workspace> {
    return this.request(`/api/platform/workspaces/${workspaceId}`, {
      method: "PUT",
      body: JSON.stringify(input),
    })
  }

  deleteWorkspace(workspaceId: string): Promise<{ ok: true }> {
    return this.request(`/api/platform/workspaces/${workspaceId}`, {
      method: "DELETE",
    })
  }

  listMemberships(
    workspaceId: string
  ): Promise<{ items: WorkspaceMembership[] }> {
    return this.request(`/api/platform/workspaces/${workspaceId}/memberships`)
  }

  addMembership(
    workspaceId: string,
    input: { userId: string; role: WorkspaceRole }
  ): Promise<WorkspaceMembership> {
    return this.request(`/api/platform/workspaces/${workspaceId}/memberships`, {
      method: "POST",
      body: JSON.stringify(input),
    })
  }

  updateMembership(
    workspaceId: string,
    membershipId: string,
    input: { role: WorkspaceRole }
  ): Promise<WorkspaceMembership> {
    return this.request(
      `/api/platform/workspaces/${workspaceId}/memberships/${membershipId}`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      }
    )
  }

  removeMembership(
    workspaceId: string,
    membershipId: string
  ): Promise<{ ok: true }> {
    return this.request(
      `/api/platform/workspaces/${workspaceId}/memberships/${membershipId}`,
      { method: "DELETE" }
    )
  }

  async getAppUser(_userId: string): Promise<AppUser> {
    throw new Error("AuthClient.getAppUser: platform API not implemented yet")
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(this.url(path), {
      ...init,
      credentials: "include",
      headers: {
        ...this.authHeaders(),
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    })
    const body = (await response.json()) as T & {
      error?: string
      message?: string
    }
    if (!response.ok) {
      throw new Error(
        body.message ?? body.error ?? `Request failed: ${response.status}`
      )
    }
    return body
  }

  protected authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/json",
    }
    if (this.cookie) {
      headers.cookie = this.cookie
    }
    if (this.consoleSessionToken) {
      headers.authorization = `Bearer ${this.consoleSessionToken}`
    } else if (this.projectToken) {
      headers.authorization = `Bearer ${this.projectToken}`
    }
    return headers
  }

  protected url(path: string): string {
    return `${this.platformUrl}${path.startsWith("/") ? path : `/${path}`}`
  }
}
