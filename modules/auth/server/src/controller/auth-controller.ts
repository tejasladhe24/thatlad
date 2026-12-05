import type { OrgRole, WorkspaceRole } from "@thatlad/config"

import { AUTH_ERROR_CODES } from "../constants/errors"
import type { OrganizationMemberEntity } from "../domain/organization"
import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace"
import type { AuthManager } from "../manager/auth-manager"
import type { ConsoleSession } from "../ports/console-session"
import type { ConsoleActor } from "../service/console-authz-service"

function actorFromSession(session: ConsoleSession): ConsoleActor {
  return {
    consoleUserId: session.userId,
    superAdmin: session.superAdmin,
  }
}

function forbidden(): JsonResult {
  return { status: 403, body: { error: AUTH_ERROR_CODES.FORBIDDEN } }
}

export interface JsonResult {
  status: number
  body: Record<string, unknown>
}

function serializeProject(project: {
  id: string
  organizationId: string
  name: string
  slug: string
  modules: string[]
  createdAt: Date
}): Record<string, unknown> {
  return {
    id: project.id,
    organizationId: project.organizationId,
    name: project.name,
    slug: project.slug,
    modules: project.modules,
    createdAt: project.createdAt.toISOString(),
  }
}

function serializeWorkspace(
  workspace: WorkspaceEntity
): Record<string, unknown> {
  return {
    id: workspace.id,
    projectId: workspace.projectId,
    name: workspace.name,
    slug: workspace.slug,
    createdAt: workspace.createdAt.toISOString(),
  }
}

function serializeMember(
  member: OrganizationMemberEntity
): Record<string, unknown> {
  return {
    id: member.id,
    organizationId: member.organizationId,
    consoleUserId: member.consoleUserId,
    role: member.role,
    name: member.name,
    email: member.email,
    createdAt: member.createdAt.toISOString(),
  }
}

function serializeMembership(
  membership: WorkspaceMembershipEntity
): Record<string, unknown> {
  return {
    id: membership.id,
    workspaceId: membership.workspaceId,
    userId: membership.userId,
    role: membership.role,
    createdAt: membership.createdAt.toISOString(),
  }
}

/**
 * Transport adapter — no business logic.
 */
export class AuthController {
  constructor(private readonly authManager: AuthManager) {}

  async listOrganizations(session: ConsoleSession): Promise<JsonResult> {
    const items = await this.authManager.listOrganizationsForActor(
      actorFromSession(session)
    )
    return {
      status: 200,
      body: {
        items: items.map((organization) => ({
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
          createdAt: organization.createdAt.toISOString(),
        })),
      },
    }
  }

  async createOrganization(
    body: { name?: string },
    session: ConsoleSession
  ): Promise<JsonResult> {
    if (!body.name) {
      return {
        status: 400,
        body: { error: "name is required" },
      }
    }

    const created = await this.authManager.createOrganization({
      name: body.name,
      ownerConsoleUserId: session.userId,
    })
    if (!created.ok) {
      return {
        status: 409,
        body: {
          error: AUTH_ERROR_CODES.ORGANIZATION_SLUG_TAKEN,
          message: "An Organization with this name already exists.",
        },
      }
    }

    const organization = created.organization
    return {
      status: 201,
      body: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        createdAt: organization.createdAt.toISOString(),
      },
    }
  }

  async getOrganization(
    session: ConsoleSession,
    organizationId: string
  ): Promise<JsonResult> {
    const gated = await this.authManager.getOrganization(
      actorFromSession(session),
      organizationId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }

    return {
      status: 200,
      body: {
        id: gated.value.id,
        name: gated.value.name,
        slug: gated.value.slug,
        createdAt: gated.value.createdAt.toISOString(),
      },
    }
  }

  async listMembers(
    session: ConsoleSession,
    organizationId: string
  ): Promise<JsonResult> {
    const gated = await this.authManager.listMembers(
      actorFromSession(session),
      organizationId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }
    return {
      status: 200,
      body: { items: gated.value.map(serializeMember) },
    }
  }

  async inviteMember(
    session: ConsoleSession,
    organizationId: string,
    body: { consoleUserId?: string; role?: OrgRole }
  ): Promise<JsonResult> {
    if (!body.consoleUserId || !body.role) {
      return {
        status: 400,
        body: { error: "consoleUserId and role are required" },
      }
    }

    const gated = await this.authManager.inviteMember(
      actorFromSession(session),
      {
        organizationId,
        consoleUserId: body.consoleUserId,
        role: body.role,
      }
    )
    if (!gated.ok) return forbidden()

    const result = gated.value
    if (!result.ok) {
      if (result.error === "ORGANIZATION_NOT_FOUND") {
        return {
          status: 404,
          body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
        }
      }
      return {
        status: 409,
        body: { error: AUTH_ERROR_CODES.MEMBER_ALREADY_EXISTS },
      }
    }

    return { status: 201, body: serializeMember(result.member) }
  }

  async updateMemberRole(
    session: ConsoleSession,
    memberId: string,
    body: { role?: OrgRole }
  ): Promise<JsonResult> {
    if (!body.role) {
      return { status: 400, body: { error: "role is required" } }
    }

    const gated = await this.authManager.updateMemberRole(
      actorFromSession(session),
      memberId,
      body.role
    )
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      if (gated.value.error === "LAST_ADMIN") {
        return {
          status: 400,
          body: { error: AUTH_ERROR_CODES.LAST_ADMIN },
        }
      }
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.MEMBER_NOT_FOUND },
      }
    }

    return { status: 200, body: serializeMember(gated.value.member) }
  }

  async removeMember(
    session: ConsoleSession,
    memberId: string
  ): Promise<JsonResult> {
    const gated = await this.authManager.removeMember(
      actorFromSession(session),
      memberId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      if (gated.value.error === "LAST_ADMIN") {
        return {
          status: 400,
          body: { error: AUTH_ERROR_CODES.LAST_ADMIN },
        }
      }
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.MEMBER_NOT_FOUND },
      }
    }
    return { status: 200, body: { ok: true } }
  }

  async createProject(
    session: ConsoleSession,
    body: {
      organizationId?: string
      name?: string
      modules?: string[]
    }
  ): Promise<JsonResult> {
    if (!body.organizationId || !body.name) {
      return {
        status: 400,
        body: { error: "organizationId and name are required" },
      }
    }

    const gated = await this.authManager.createProject(
      actorFromSession(session),
      {
        organizationId: body.organizationId,
        name: body.name,
        modules: body.modules,
      }
    )
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }

    return { status: 201, body: serializeProject(gated.value) }
  }

  async listProjects(
    session: ConsoleSession,
    organizationId: string
  ): Promise<JsonResult> {
    const gated = await this.authManager.listProjects(
      actorFromSession(session),
      organizationId
    )
    if (!gated.ok) return forbidden()
    return {
      status: 200,
      body: { items: gated.value.map(serializeProject) },
    }
  }

  async setProjectModules(
    projectId: string,
    body: { modules?: string[] }
  ): Promise<JsonResult> {
    if (!Array.isArray(body.modules)) {
      return { status: 400, body: { error: "modules array is required" } }
    }

    const project = await this.authManager.setProjectModules(
      projectId,
      body.modules
    )
    if (!project) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PROJECT_NOT_FOUND },
      }
    }

    return { status: 200, body: serializeProject(project) }
  }

  async createWorkspace(body: {
    projectId?: string
    name?: string
    adminUserId?: string
    role?: WorkspaceRole
  }): Promise<JsonResult> {
    if (!body.projectId || !body.name || !body.adminUserId) {
      return {
        status: 400,
        body: { error: "projectId, name, and adminUserId are required" },
      }
    }

    const project = await this.authManager.getProject(body.projectId)
    if (!project) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PROJECT_NOT_FOUND },
      }
    }

    const workspace = await this.authManager.createWorkspace({
      projectId: body.projectId,
      name: body.name,
      adminUserId: body.adminUserId,
      role: body.role,
    })

    return { status: 201, body: serializeWorkspace(workspace) }
  }

  async listWorkspaces(projectId: string): Promise<JsonResult> {
    const workspaces = await this.authManager.listWorkspaces(projectId)
    return {
      status: 200,
      body: { items: workspaces.map(serializeWorkspace) },
    }
  }

  async getWorkspace(workspaceId: string): Promise<JsonResult> {
    const workspace = await this.authManager.getWorkspace(workspaceId)
    if (!workspace) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.WORKSPACE_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeWorkspace(workspace) }
  }

  async updateWorkspace(
    workspaceId: string,
    body: { name?: string }
  ): Promise<JsonResult> {
    if (!body.name) {
      return { status: 400, body: { error: "name is required" } }
    }

    const workspace = await this.authManager.updateWorkspace(
      workspaceId,
      body.name
    )
    if (!workspace) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.WORKSPACE_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeWorkspace(workspace) }
  }

  async deleteWorkspace(workspaceId: string): Promise<JsonResult> {
    const result = await this.authManager.deleteWorkspace(workspaceId)
    if (!result.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.WORKSPACE_NOT_FOUND },
      }
    }
    return { status: 200, body: { ok: true } }
  }

  async listMemberships(workspaceId: string): Promise<JsonResult> {
    const memberships = await this.authManager.listMemberships(workspaceId)
    if (!memberships) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.WORKSPACE_NOT_FOUND },
      }
    }
    return {
      status: 200,
      body: { items: memberships.map(serializeMembership) },
    }
  }

  async addMembership(
    workspaceId: string,
    body: { userId?: string; role?: WorkspaceRole }
  ): Promise<JsonResult> {
    if (!body.userId || !body.role) {
      return {
        status: 400,
        body: { error: "userId and role are required" },
      }
    }

    const result = await this.authManager.addMembership({
      workspaceId,
      userId: body.userId,
      role: body.role,
    })

    if (!result.ok) {
      if (result.error === "WORKSPACE_NOT_FOUND") {
        return {
          status: 404,
          body: { error: AUTH_ERROR_CODES.WORKSPACE_NOT_FOUND },
        }
      }
      return {
        status: 409,
        body: { error: AUTH_ERROR_CODES.MEMBERSHIP_ALREADY_EXISTS },
      }
    }

    return { status: 201, body: serializeMembership(result.membership) }
  }

  async updateMembershipRole(
    membershipId: string,
    body: { role?: WorkspaceRole }
  ): Promise<JsonResult> {
    if (!body.role) {
      return { status: 400, body: { error: "role is required" } }
    }

    const result = await this.authManager.updateMembershipRole(
      membershipId,
      body.role
    )
    if (!result.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.MEMBERSHIP_NOT_FOUND },
      }
    }

    return { status: 200, body: serializeMembership(result.membership) }
  }

  async removeMembership(membershipId: string): Promise<JsonResult> {
    const result = await this.authManager.removeMembership(membershipId)
    if (!result.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.MEMBERSHIP_NOT_FOUND },
      }
    }
    return { status: 200, body: { ok: true } }
  }
}
