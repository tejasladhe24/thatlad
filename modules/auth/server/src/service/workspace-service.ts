import type { WorkspaceEntity } from "../domain/workspace.ts"
import type { IWorkspaceDao } from "../ports/workspace-dao.ts"
import { createId } from "../utils/id.ts"
import { slugify } from "../utils/slugify.ts"

export interface CreateWorkspaceInput {
  projectId: string
  name: string
  adminUserId: string
  role?: string
}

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

  async listWorkspaces(projectId: string): Promise<WorkspaceEntity[]> {
    return this.workspaceDao.listByProjectId(projectId)
  }
}
