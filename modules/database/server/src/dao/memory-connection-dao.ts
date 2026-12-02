import type { ConnectionRecord, IConnectionDao } from "../ports/connection-dao"

export class MemoryConnectionDao implements IConnectionDao {
  private readonly records: ConnectionRecord[] = []

  async findById(id: string): Promise<ConnectionRecord | null> {
    return this.records.find((record) => record.id === id) ?? null
  }

  async listByProjectId(projectId: string): Promise<ConnectionRecord[]> {
    return this.records.filter((record) => record.projectId === projectId)
  }

  async insert(record: ConnectionRecord): Promise<void> {
    this.records.push(record)
  }
}
