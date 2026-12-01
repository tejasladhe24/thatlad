import type { WorkspaceRole } from "@thatlad/config"

import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace"
import type { IWorkspaceDao } from "../ports/workspace-dao"

/** In-memory DAO — kept for port completeness; composition uses Drizzle. */
export class MemoryWorkspaceDao implements IWorkspaceDao {
  private readonly workspaces = new Map<string, WorkspaceEntity>()
  private readonly memberships: WorkspaceMembershipEntity[] = []

  async findById(id: string): Promise<WorkspaceEntity | null> {
    return this.workspaces.get(id) ?? null
  }

  async listByProjectId(projectId: string): Promise<WorkspaceEntity[]> {
    return [...this.workspaces.values()].filter(
      (workspace) => workspace.projectId === projectId
    )
  }

  async insert(workspace: WorkspaceEntity): Promise<void> {
    this.workspaces.set(workspace.id, workspace)
  }

  async update(workspace: WorkspaceEntity): Promise<void> {
    this.workspaces.set(workspace.id, workspace)
  }

  async delete(workspaceId: string): Promise<void> {
    for (let i = this.memberships.length - 1; i >= 0; i--) {
      if (this.memberships[i]!.workspaceId === workspaceId) {
        this.memberships.splice(i, 1)
      }
    }
    this.workspaces.delete(workspaceId)
  }

  async addMember(membership: WorkspaceMembershipEntity): Promise<void> {
    this.memberships.push(membership)
  }

  async listMemberships(
    workspaceId: string
  ): Promise<WorkspaceMembershipEntity[]> {
    return this.memberships.filter(
      (membership) => membership.workspaceId === workspaceId
    )
  }

  async findMembershipById(
    membershipId: string
  ): Promise<WorkspaceMembershipEntity | null> {
    return (
      this.memberships.find((membership) => membership.id === membershipId) ??
      null
    )
  }

  async findMembershipByWorkspaceAndUser(
    workspaceId: string,
    userId: string
  ): Promise<WorkspaceMembershipEntity | null> {
    return (
      this.memberships.find(
        (membership) =>
          membership.workspaceId === workspaceId && membership.userId === userId
      ) ?? null
    )
  }

  async updateMembershipRole(
    membershipId: string,
    role: WorkspaceRole
  ): Promise<void> {
    const membership = this.memberships.find((item) => item.id === membershipId)
    if (membership) membership.role = role
  }

  async removeMembership(membershipId: string): Promise<void> {
    const index = this.memberships.findIndex(
      (membership) => membership.id === membershipId
    )
    if (index >= 0) this.memberships.splice(index, 1)
  }
}
