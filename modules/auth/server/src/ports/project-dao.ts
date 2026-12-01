import type { ProjectEntity } from "../domain/project.ts"

export interface IProjectDao {
  findById(id: string): Promise<ProjectEntity | null>
  listByOrganizationId(organizationId: string): Promise<ProjectEntity[]>
  insert(project: ProjectEntity): Promise<void>
  update(project: ProjectEntity): Promise<void>
}
