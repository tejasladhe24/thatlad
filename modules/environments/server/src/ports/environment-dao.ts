export interface EnvironmentRecord {
  id: string
  organizationId: string
  projectId: string
  name: string
  slug: string
  branch: string
  createdAt: Date
  updatedAt: Date
}

export interface IEnvironmentDao {
  findById(id: string): Promise<EnvironmentRecord | null>
  listByProjectId(projectId: string): Promise<EnvironmentRecord[]>
  listByOrganizationId(organizationId: string): Promise<EnvironmentRecord[]>
  findByProjectSlug(
    projectId: string,
    slug: string
  ): Promise<EnvironmentRecord | null>
  findByProjectBranch(
    projectId: string,
    branch: string
  ): Promise<EnvironmentRecord | null>
  insert(record: EnvironmentRecord): Promise<void>
  update(record: EnvironmentRecord): Promise<void>
  delete(id: string): Promise<void>
}

/** Port consumed by Vault to validate environment ids on create/update. */
export interface IEnvironmentValidator {
  areValidForProject(
    projectId: string,
    environmentIds: string[]
  ): Promise<boolean>
}
