import { eq } from "drizzle-orm"

import type { AppAuthDb } from "@thatlad/platform-db"
import { workspaceMemberships, workspaces } from "@thatlad/platform-db/schema"

import type {
  WorkspaceEntity,
  WorkspaceMembershipEntity,
} from "../domain/workspace"
import type { IWorkspaceDao } from "../ports/workspace-dao"

export class DrizzleWorkspaceDao implements IWorkspaceDao {
  constructor(private readonly db: AppAuthDb) {}

  async findById(id: string): Promise<WorkspaceEntity | null> {
    const [row] = await this.db
      .select()
      .from(workspaces)
      .where(eq(workspaces.id, id))
      .limit(1)
    return row ? toWorkspace(row) : null
  }

  async listByProjectId(projectId: string): Promise<WorkspaceEntity[]> {
    const rows = await this.db
      .select()
      .from(workspaces)
      .where(eq(workspaces.projectId, projectId))
    return rows.map(toWorkspace)
  }

  async insert(workspace: WorkspaceEntity): Promise<void> {
    await this.db.insert(workspaces).values({
      id: workspace.id,
      projectId: workspace.projectId,
      name: workspace.name,
      slug: workspace.slug,
      createdAt: workspace.createdAt,
    })
  }

  async addMember(membership: WorkspaceMembershipEntity): Promise<void> {
    await this.db.insert(workspaceMemberships).values({
      id: membership.id,
      workspaceId: membership.workspaceId,
      userId: membership.userId,
      role: membership.role,
      createdAt: membership.createdAt,
    })
  }
}

function toWorkspace(row: typeof workspaces.$inferSelect): WorkspaceEntity {
  return {
    id: row.id,
    projectId: row.projectId,
    name: row.name,
    slug: row.slug,
    createdAt: row.createdAt,
  }
}
