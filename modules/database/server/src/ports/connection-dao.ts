export interface ConnectionRecord {
  id: string
  projectId: string
  label: string
  connectionRef: string
  engine: "postgres"
  createdAt: Date
}

export interface IConnectionDao {
  findById(id: string): Promise<ConnectionRecord | null>
  listByProjectId(projectId: string): Promise<ConnectionRecord[]>
  insert(record: ConnectionRecord): Promise<void>
}
