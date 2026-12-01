import { and, eq } from "drizzle-orm"

import type { WorkspaceRole } from "@thatlad/config"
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

  async update(workspace: WorkspaceEntity): Promise<void> {
    await this.db
      .update(workspaces)
      .set({
        name: workspace.name,
        slug: workspace.slug,
      })
      .where(eq(workspaces.id, workspace.id))
  }

  async delete(workspaceId: string): Promise<void> {
    await this.db
      .delete(workspaceMemberships)
      .where(eq(workspaceMemberships.workspaceId, workspaceId))
    await this.db.delete(workspaces).where(eq(workspaces.id, workspaceId))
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

  async listMemberships(
    workspaceId: string
  ): Promise<WorkspaceMembershipEntity[]> {
    const rows = await this.db
      .select()
      .from(workspaceMemberships)
      .where(eq(workspaceMemberships.workspaceId, workspaceId))
    return rows.map(toMembership)
  }

  async findMembershipById(
    membershipId: string
  ): Promise<WorkspaceMembershipEntity | null> {
    const [row] = await this.db
      .select()
      .from(workspaceMemberships)
      .where(eq(workspaceMemberships.id, membershipId))
      .limit(1)
    return row ? toMembership(row) : null
  }

  async findMembershipByWorkspaceAndUser(
    workspaceId: string,
    userId: string
  ): Promise<WorkspaceMembershipEntity | null> {
    const [row] = await this.db
      .select()
      .from(workspaceMemberships)
      .where(
        and(
          eq(workspaceMemberships.workspaceId, workspaceId),
          eq(workspaceMemberships.userId, userId)
        )
      )
      .limit(1)
    return row ? toMembership(row) : null
  }

  async updateMembershipRole(
    membershipId: string,
    role: WorkspaceRole
  ): Promise<void> {
    await this.db
      .update(workspaceMemberships)
      .set({ role })
      .where(eq(workspaceMemberships.id, membershipId))
  }

  async removeMembership(membershipId: string): Promise<void> {
    await this.db
      .delete(workspaceMemberships)
      .where(eq(workspaceMemberships.id, membershipId))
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

function toMembership(
  row: typeof workspaceMemberships.$inferSelect
): WorkspaceMembershipEntity {
  return {
    id: row.id,
    workspaceId: row.workspaceId,
    userId: row.userId,
    role: row.role as WorkspaceRole,
    createdAt: row.createdAt,
  }
}
