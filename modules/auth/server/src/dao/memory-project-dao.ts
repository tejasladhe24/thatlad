import type { ProjectEntity } from "../domain/project.ts"
import type { IProjectDao } from "../ports/project-dao.ts"

export class MemoryProjectDao implements IProjectDao {
  private readonly projects = new Map<string, ProjectEntity>()

  async findById(id: string): Promise<ProjectEntity | null> {
    return this.projects.get(id) ?? null
  }

  async listByOrganizationId(organizationId: string): Promise<ProjectEntity[]> {
    return [...this.projects.values()].filter(
      (project) => project.organizationId === organizationId
    )
  }

  async insert(project: ProjectEntity): Promise<void> {
    this.projects.set(project.id, project)
  }

  async update(project: ProjectEntity): Promise<void> {
    this.projects.set(project.id, project)
  }
}
