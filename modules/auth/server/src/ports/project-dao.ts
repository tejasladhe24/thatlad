import type { ProjectEntity } from "../domain/project"

export interface IProjectDao {
  findById(id: string): Promise<ProjectEntity | null>
  listByOrganizationId(organizationId: string): Promise<ProjectEntity[]>
  insert(project: ProjectEntity): Promise<void>
  update(project: ProjectEntity): Promise<void>
}
