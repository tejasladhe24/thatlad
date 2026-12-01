import { eq, inArray } from "drizzle-orm"

import type { ConsoleDb } from "@thatlad/platform-db"
import { projectModules, projects } from "@thatlad/platform-db/schema"

import type { ProjectEntity } from "../domain/project"
import type { IProjectDao } from "../ports/project-dao"
import { createId } from "../utils/id"

export class DrizzleProjectDao implements IProjectDao {
  constructor(private readonly db: ConsoleDb) {}

  async findById(id: string): Promise<ProjectEntity | null> {
    const [row] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1)
    if (!row) return null
    const modules = await this.loadModules([id])
    return toProject(row, modules.get(id) ?? [])
  }

  async listByOrganizationId(organizationId: string): Promise<ProjectEntity[]> {
    const rows = await this.db
      .select()
      .from(projects)
      .where(eq(projects.organizationId, organizationId))
    if (rows.length === 0) return []
    const modules = await this.loadModules(rows.map((row) => row.id))
    return rows.map((row) => toProject(row, modules.get(row.id) ?? []))
  }

  async insert(project: ProjectEntity): Promise<void> {
    await this.db.insert(projects).values({
      id: project.id,
      organizationId: project.organizationId,
      name: project.name,
      slug: project.slug,
      createdAt: project.createdAt,
    })
    await this.replaceModules(project.id, project.modules)
  }

  async update(project: ProjectEntity): Promise<void> {
    await this.db
      .update(projects)
      .set({
        organizationId: project.organizationId,
        name: project.name,
        slug: project.slug,
      })
      .where(eq(projects.id, project.id))
    await this.replaceModules(project.id, project.modules)
  }

  private async loadModules(
    projectIds: string[]
  ): Promise<Map<string, string[]>> {
    const result = new Map<string, string[]>()
    if (projectIds.length === 0) return result

    const rows = await this.db
      .select()
      .from(projectModules)
      .where(inArray(projectModules.projectId, projectIds))

    for (const row of rows) {
      if (!row.enabled) continue
      const list = result.get(row.projectId) ?? []
      list.push(row.moduleId)
      result.set(row.projectId, list)
    }
    return result
  }

  private async replaceModules(
    projectId: string,
    modules: string[]
  ): Promise<void> {
    await this.db
      .delete(projectModules)
      .where(eq(projectModules.projectId, projectId))

    if (modules.length === 0) return

    await this.db.insert(projectModules).values(
      modules.map((moduleId) => ({
        id: createId("pmod"),
        projectId,
        moduleId,
        enabled: true,
      }))
    )
  }
}

function toProject(
  row: typeof projects.$inferSelect,
  modules: string[]
): ProjectEntity {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    slug: row.slug,
    modules,
    createdAt: row.createdAt,
  }
}
