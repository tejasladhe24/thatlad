import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace.ts"
import type { IWorkspaceDao } from "../ports/workspace-dao.ts"

/** In-memory DAO for Phase 0 — replace with Drizzle DAO in Phase 2. */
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

  async addMember(membership: WorkspaceMembershipEntity): Promise<void> {
    this.memberships.push(membership)
  }
}
