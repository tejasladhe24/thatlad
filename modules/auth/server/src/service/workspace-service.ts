import type { WorkspaceRole } from "@thatlad/config"

import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace"
import type { IWorkspaceDao } from "../ports/workspace-dao"
import { createId } from "../utils/id"
import { slugify } from "../utils/slugify"

export interface CreateWorkspaceInput {
  projectId: string
  name: string
  adminUserId: string
  role?: WorkspaceRole
}

export interface AddMembershipInput {
  workspaceId: string
  userId: string
  role: WorkspaceRole
}

export type AddMembershipResult =
  | { ok: true; membership: WorkspaceMembershipEntity }
  | {
      ok: false
      error: "WORKSPACE_NOT_FOUND" | "MEMBERSHIP_ALREADY_EXISTS"
    }

export type MembershipMutationResult =
  | { ok: true; membership: WorkspaceMembershipEntity }
  | { ok: false; error: "MEMBERSHIP_NOT_FOUND" }

export class WorkspaceService {
  constructor(private readonly workspaceDao: IWorkspaceDao) {}

  async createWorkspace(input: CreateWorkspaceInput): Promise<WorkspaceEntity> {
    const workspace: WorkspaceEntity = {
      id: createId("ws"),
      projectId: input.projectId,
      name: input.name,
      slug: slugify(input.name),
      createdAt: new Date(),
    }

    await this.workspaceDao.insert(workspace)
    await this.workspaceDao.addMember({
      id: createId("wsmem"),
      workspaceId: workspace.id,
      userId: input.adminUserId,
      role: input.role ?? "workspace_admin",
      createdAt: new Date(),
    })

    return workspace
  }

  async getWorkspace(id: string): Promise<WorkspaceEntity | null> {
    return this.workspaceDao.findById(id)
  }

  async listWorkspaces(projectId: string): Promise<WorkspaceEntity[]> {
    return this.workspaceDao.listByProjectId(projectId)
  }

  async updateWorkspace(
    workspaceId: string,
    name: string
  ): Promise<WorkspaceEntity | null> {
    const existing = await this.workspaceDao.findById(workspaceId)
    if (!existing) return null

    const next: WorkspaceEntity = {
      ...existing,
      name,
      slug: slugify(name),
    }
    await this.workspaceDao.update(next)
    return next
  }

  async deleteWorkspace(
    workspaceId: string
  ): Promise<{ ok: true } | { ok: false; error: "WORKSPACE_NOT_FOUND" }> {
    const existing = await this.workspaceDao.findById(workspaceId)
    if (!existing) return { ok: false, error: "WORKSPACE_NOT_FOUND" }

    await this.workspaceDao.delete(workspaceId)
    return { ok: true }
  }

  async listMemberships(
    workspaceId: string
  ): Promise<WorkspaceMembershipEntity[] | null> {
    const workspace = await this.workspaceDao.findById(workspaceId)
    if (!workspace) return null
    return this.workspaceDao.listMemberships(workspaceId)
  }

  async addMembership(input: AddMembershipInput): Promise<AddMembershipResult> {
    const workspace = await this.workspaceDao.findById(input.workspaceId)
    if (!workspace) {
      return { ok: false, error: "WORKSPACE_NOT_FOUND" }
    }

    const existing = await this.workspaceDao.findMembershipByWorkspaceAndUser(
      input.workspaceId,
      input.userId
    )
    if (existing) {
      return { ok: false, error: "MEMBERSHIP_ALREADY_EXISTS" }
    }

    const membership: WorkspaceMembershipEntity = {
      id: createId("wsmem"),
      workspaceId: input.workspaceId,
      userId: input.userId,
      role: input.role,
      createdAt: new Date(),
    }
    await this.workspaceDao.addMember(membership)
    return { ok: true, membership }
  }

  async updateMembershipRole(
    membershipId: string,
    role: WorkspaceRole
  ): Promise<MembershipMutationResult> {
    const membership = await this.workspaceDao.findMembershipById(membershipId)
    if (!membership) return { ok: false, error: "MEMBERSHIP_NOT_FOUND" }

    await this.workspaceDao.updateMembershipRole(membershipId, role)
    return { ok: true, membership: { ...membership, role } }
  }

  async removeMembership(
    membershipId: string
  ): Promise<{ ok: true } | { ok: false; error: "MEMBERSHIP_NOT_FOUND" }> {
    const membership = await this.workspaceDao.findMembershipById(membershipId)
    if (!membership) return { ok: false, error: "MEMBERSHIP_NOT_FOUND" }

    await this.workspaceDao.removeMembership(membershipId)
    return { ok: true }
  }
}
