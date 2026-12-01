import type { WorkspaceRole } from "@thatlad/config"

import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace"

export interface IWorkspaceDao {
  findById(id: string): Promise<WorkspaceEntity | null>
  listByProjectId(projectId: string): Promise<WorkspaceEntity[]>
  insert(workspace: WorkspaceEntity): Promise<void>
  update(workspace: WorkspaceEntity): Promise<void>
  delete(workspaceId: string): Promise<void>
  addMember(membership: WorkspaceMembershipEntity): Promise<void>
  listMemberships(workspaceId: string): Promise<WorkspaceMembershipEntity[]>
  findMembershipById(
    membershipId: string
  ): Promise<WorkspaceMembershipEntity | null>
  findMembershipByWorkspaceAndUser(
    workspaceId: string,
    userId: string
  ): Promise<WorkspaceMembershipEntity | null>
  updateMembershipRole(membershipId: string, role: WorkspaceRole): Promise<void>
  removeMembership(membershipId: string): Promise<void>
}
