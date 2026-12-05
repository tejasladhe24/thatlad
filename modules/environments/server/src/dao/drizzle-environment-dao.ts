import { and, eq } from "drizzle-orm"

import type { ConsoleDb } from "@thatlad/platform-db"
import { projectEnvironments } from "@thatlad/platform-db/schema"

import type {
  EnvironmentRecord,
  IEnvironmentDao,
} from "../ports/environment-dao"

export class DrizzleEnvironmentDao implements IEnvironmentDao {
  constructor(private readonly db: ConsoleDb) {}

  async findById(id: string): Promise<EnvironmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(projectEnvironments)
      .where(eq(projectEnvironments.id, id))
      .limit(1)
    return row ? toRecord(row) : null
  }

  async listByProjectId(projectId: string): Promise<EnvironmentRecord[]> {
    const rows = await this.db
      .select()
      .from(projectEnvironments)
      .where(eq(projectEnvironments.projectId, projectId))
    return rows.map(toRecord)
  }

  async listByOrganizationId(
    organizationId: string
  ): Promise<EnvironmentRecord[]> {
    const rows = await this.db
      .select()
      .from(projectEnvironments)
      .where(eq(projectEnvironments.organizationId, organizationId))
    return rows.map(toRecord)
  }

  async findByProjectSlug(
    projectId: string,
    slug: string
  ): Promise<EnvironmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(projectEnvironments)
      .where(
        and(
          eq(projectEnvironments.projectId, projectId),
          eq(projectEnvironments.slug, slug)
        )
      )
      .limit(1)
    return row ? toRecord(row) : null
  }

  async findByProjectBranch(
    projectId: string,
    branch: string
  ): Promise<EnvironmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(projectEnvironments)
      .where(
        and(
          eq(projectEnvironments.projectId, projectId),
          eq(projectEnvironments.branch, branch)
        )
      )
      .limit(1)
    return row ? toRecord(row) : null
  }

  async insert(record: EnvironmentRecord): Promise<void> {
    await this.db.insert(projectEnvironments).values({
      id: record.id,
      organizationId: record.organizationId,
      projectId: record.projectId,
      name: record.name,
      slug: record.slug,
      branch: record.branch,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
  }

  async update(record: EnvironmentRecord): Promise<void> {
    await this.db
      .update(projectEnvironments)
      .set({
        name: record.name,
        slug: record.slug,
        branch: record.branch,
        updatedAt: record.updatedAt,
      })
      .where(eq(projectEnvironments.id, record.id))
  }

  async delete(id: string): Promise<void> {
    await this.db
      .delete(projectEnvironments)
      .where(eq(projectEnvironments.id, id))
  }
}

function toRecord(
  row: typeof projectEnvironments.$inferSelect
): EnvironmentRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    name: row.name,
    slug: row.slug,
    branch: row.branch,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}
