import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace.ts"

export interface IWorkspaceDao {
  findById(id: string): Promise<WorkspaceEntity | null>
  listByProjectId(projectId: string): Promise<WorkspaceEntity[]>
  insert(workspace: WorkspaceEntity): Promise<void>
  addMember(membership: WorkspaceMembershipEntity): Promise<void>
}
