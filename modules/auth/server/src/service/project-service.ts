import type { ProjectEntity } from "../domain/project"
import type { IProjectDao } from "../ports/project-dao"
import { createId } from "../utils/id"
import { slugify } from "../utils/slugify"

export interface CreateProjectInput {
  organizationId: string
  name: string
  modules?: string[]
}

export class ProjectService {
  constructor(private readonly projectDao: IProjectDao) {}

  async createProject(input: CreateProjectInput): Promise<ProjectEntity> {
    const project: ProjectEntity = {
      id: createId("proj"),
      organizationId: input.organizationId,
      name: input.name,
      slug: slugify(input.name),
      modules: input.modules ?? [],
      createdAt: new Date(),
    }
    await this.projectDao.insert(project)
    return project
  }

  async getProject(id: string): Promise<ProjectEntity | null> {
    return this.projectDao.findById(id)
  }

  async listProjects(organizationId: string): Promise<ProjectEntity[]> {
    return this.projectDao.listByOrganizationId(organizationId)
  }

  async setModules(
    projectId: string,
    modules: string[]
  ): Promise<ProjectEntity | null> {
    const existing = await this.projectDao.findById(projectId)
    if (!existing) return null
    const next = { ...existing, modules }
    await this.projectDao.update(next)
    return next
  }
}
