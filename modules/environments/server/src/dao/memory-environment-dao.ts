import type {
  EnvironmentRecord,
  IEnvironmentDao,
} from "../ports/environment-dao"

export class MemoryEnvironmentDao implements IEnvironmentDao {
  private readonly records: EnvironmentRecord[] = []

  async findById(id: string): Promise<EnvironmentRecord | null> {
    return this.records.find((record) => record.id === id) ?? null
  }

  async listByProjectId(projectId: string): Promise<EnvironmentRecord[]> {
    return this.records.filter((record) => record.projectId === projectId)
  }

  async listByOrganizationId(
    organizationId: string
  ): Promise<EnvironmentRecord[]> {
    return this.records.filter(
      (record) => record.organizationId === organizationId
    )
  }

  async findByProjectSlug(
    projectId: string,
    slug: string
  ): Promise<EnvironmentRecord | null> {
    return (
      this.records.find(
        (record) => record.projectId === projectId && record.slug === slug
      ) ?? null
    )
  }

  async findByProjectBranch(
    projectId: string,
    branch: string
  ): Promise<EnvironmentRecord | null> {
    return (
      this.records.find(
        (record) => record.projectId === projectId && record.branch === branch
      ) ?? null
    )
  }

  async insert(record: EnvironmentRecord): Promise<void> {
    this.records.push(record)
  }

  async update(record: EnvironmentRecord): Promise<void> {
    const index = this.records.findIndex((item) => item.id === record.id)
    if (index >= 0) this.records[index] = record
  }

  async delete(id: string): Promise<void> {
    const index = this.records.findIndex((item) => item.id === id)
    if (index >= 0) this.records.splice(index, 1)
  }
}
