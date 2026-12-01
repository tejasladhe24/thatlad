import type { ProjectEntity } from "../domain/project.ts"
import type { IProjectDao } from "../ports/project-dao.ts"
import { createId } from "../utils/id.ts"
import { slugify } from "../utils/slugify.ts"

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
