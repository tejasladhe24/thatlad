import type { OrgRole, WorkspaceRole } from "@thatlad/config"

import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization"
import type { ProjectEntity } from "../domain/project"
import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace"
import type { OrganizationService } from "../service/organization-service"
import {
  type CreateOrganizationInput,
  type CreateOrganizationResult,
  type InviteMemberInput,
  type InviteMemberResult,
  type MemberMutationResult,
} from "../service/organization-service"
import type {
  ConsoleActor,
  ConsoleAuthzService,
} from "../service/console-authz-service"
import type { ProjectService } from "../service/project-service"
import { type CreateProjectInput } from "../service/project-service"
import type { PermissionGroupService } from "../service/permission-group-service"
import type { WorkspaceService } from "../service/workspace-service"
import {
  type AddMembershipInput,
  type AddMembershipResult,
  type CreateWorkspaceInput,
  type MembershipMutationResult,
} from "../service/workspace-service"

export type GatedResult<T> =
  { ok: true; value: T } | { ok: false; error: "FORBIDDEN" }

/**
 * Orchestrates Plane A (Organization / Project / Member) and Plane B
 * (Workspace / WorkspaceRole membership) use cases.
 */
export class AuthManager {
  constructor(
    private readonly organizationService: OrganizationService,
    private readonly projectService: ProjectService,
    private readonly workspaceService: WorkspaceService,
    private readonly consoleAuthz: ConsoleAuthzService,
    private readonly permissionGroupService: PermissionGroupService
  ) {}

  createOrganization(
    input: CreateOrganizationInput
  ): Promise<CreateOrganizationResult> {
    return this.organizationService.createOrganization(input)
  }

  async getOrganization(
    actor: ConsoleActor,
    id: string
  ): Promise<GatedResult<OrganizationEntity | null>> {
    const organization = await this.organizationService.getOrganization(id)
    if (!organization) return { ok: true, value: null }
    const access = await this.consoleAuthz.requireOrgAccess(actor, id)
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return { ok: true, value: organization }
  }

  listOrganizations(): Promise<OrganizationEntity[]> {
    return this.organizationService.listOrganizations()
  }

  listOrganizationsForActor(
    actor: ConsoleActor
  ): Promise<OrganizationEntity[]> {
    if (actor.superAdmin) {
      return this.organizationService.listOrganizations()
    }
    return this.organizationService.listOrganizationsForUser(
      actor.consoleUserId
    )
  }

  async listMembers(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<GatedResult<OrganizationMemberEntity[] | null>> {
    const members = await this.organizationService.listMembers(organizationId)
    if (!members) return { ok: true, value: null }
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return { ok: true, value: members }
  }

  async inviteMember(
    actor: ConsoleActor,
    input: InviteMemberInput
  ): Promise<GatedResult<InviteMemberResult>> {
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      input.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.organizationService.inviteMember(input),
    }
  }

  async updateMemberRole(
    actor: ConsoleActor,
    memberId: string,
    role: OrgRole
  ): Promise<GatedResult<MemberMutationResult>> {
    const existing = await this.organizationService.getMember(memberId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "MEMBER_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.organizationService.updateMemberRole(memberId, role),
    }
  }

  async removeMember(
    actor: ConsoleActor,
    memberId: string
  ): Promise<
    GatedResult<
      { ok: true } | { ok: false; error: "MEMBER_NOT_FOUND" | "LAST_ADMIN" }
    >
  > {
    const existing = await this.organizationService.getMember(memberId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "MEMBER_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    const removed = await this.organizationService.removeMember(memberId)
    if (removed.ok) {
      await this.permissionGroupService.clearMembershipsForOrgUser(
        existing.organizationId,
        existing.consoleUserId
      )
    }
    return { ok: true, value: removed }
  }

  async createProject(
    actor: ConsoleActor,
    input: CreateProjectInput
  ): Promise<GatedResult<ProjectEntity | null>> {
    const organization = await this.organizationService.getOrganization(
      input.organizationId
    )
    if (!organization) return { ok: true, value: null }
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      input.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    const permitted = await this.consoleAuthz.requirePermission(
      actor,
      input.organizationId,
      "projects.write"
    )
    if (!permitted.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.projectService.createProject(input),
    }
  }

  getProject(id: string): Promise<ProjectEntity | null> {
    return this.projectService.getProject(id)
  }

  async listProjects(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<GatedResult<ProjectEntity[]>> {
    const organization =
      await this.organizationService.getOrganization(organizationId)
    if (!organization) return { ok: true, value: [] }
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.projectService.listProjects(organizationId),
    }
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

  getWorkspace(id: string): Promise<WorkspaceEntity | null> {
    return this.workspaceService.getWorkspace(id)
  }

  listWorkspaces(projectId: string): Promise<WorkspaceEntity[]> {
    return this.workspaceService.listWorkspaces(projectId)
  }

  updateWorkspace(
    workspaceId: string,
    name: string
  ): Promise<WorkspaceEntity | null> {
    return this.workspaceService.updateWorkspace(workspaceId, name)
  }

  deleteWorkspace(
    workspaceId: string
  ): Promise<{ ok: true } | { ok: false; error: "WORKSPACE_NOT_FOUND" }> {
    return this.workspaceService.deleteWorkspace(workspaceId)
  }

  listMemberships(
    workspaceId: string
  ): Promise<WorkspaceMembershipEntity[] | null> {
    return this.workspaceService.listMemberships(workspaceId)
  }

  addMembership(input: AddMembershipInput): Promise<AddMembershipResult> {
    return this.workspaceService.addMembership(input)
  }

  updateMembershipRole(
    membershipId: string,
    role: WorkspaceRole
  ): Promise<MembershipMutationResult> {
    return this.workspaceService.updateMembershipRole(membershipId, role)
  }

  removeMembership(
    membershipId: string
  ): Promise<{ ok: true } | { ok: false; error: "MEMBERSHIP_NOT_FOUND" }> {
    return this.workspaceService.removeMembership(membershipId)
  }
}
