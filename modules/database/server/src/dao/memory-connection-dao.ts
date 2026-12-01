import type {
  ConnectionRecord,
  IConnectionDao,
} from "../ports/connection-dao.ts"

export class MemoryConnectionDao implements IConnectionDao {
  private readonly records: ConnectionRecord[] = []

  async listByProjectId(projectId: string): Promise<ConnectionRecord[]> {
    return this.records.filter((record) => record.projectId === projectId)
  }

  async insert(record: ConnectionRecord): Promise<void> {
    this.records.push(record)
  }
}
