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
  type InviteMemberInput,
  type InviteMemberResult,
  type MemberMutationResult,
} from "../service/organization-service"
import type { ProjectService } from "../service/project-service"
import { type CreateProjectInput } from "../service/project-service"
import type { WorkspaceService } from "../service/workspace-service"
import {
  type AddMembershipInput,
  type AddMembershipResult,
  type CreateWorkspaceInput,
  type MembershipMutationResult,
} from "../service/workspace-service"

/**
 * Orchestrates Plane A (Organization / Project / Member) and Plane B
 * (Workspace / WorkspaceRole membership) use cases.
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

  listOrganizationsForUser(
    consoleUserId: string
  ): Promise<OrganizationEntity[]> {
    return this.organizationService.listOrganizationsForUser(consoleUserId)
  }

  listMembers(
    organizationId: string
  ): Promise<OrganizationMemberEntity[] | null> {
    return this.organizationService.listMembers(organizationId)
  }

  inviteMember(input: InviteMemberInput): Promise<InviteMemberResult> {
    return this.organizationService.inviteMember(input)
  }

  updateMemberRole(
    memberId: string,
    role: OrgRole
  ): Promise<MemberMutationResult> {
    return this.organizationService.updateMemberRole(memberId, role)
  }

  removeMember(
    memberId: string
  ): Promise<{ ok: true } | { ok: false; error: "MEMBER_NOT_FOUND" }> {
    return this.organizationService.removeMember(memberId)
  }

  createProject(input: CreateProjectInput): Promise<ProjectEntity> {
    return this.projectService.createProject(input)
  }

  getProject(id: string): Promise<ProjectEntity | null> {
    return this.projectService.getProject(id)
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
