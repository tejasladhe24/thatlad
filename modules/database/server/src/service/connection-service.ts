import type { ConnectionRecord, IConnectionDao } from "../ports/connection-dao"
import { createId } from "../utils/id"

export interface RegisterConnectionInput {
  projectId: string
  label: string
  connectionRef: string
  engine?: "postgres"
}

export class ConnectionService {
  constructor(private readonly connectionDao: IConnectionDao) {}

  listConnections(projectId: string): Promise<ConnectionRecord[]> {
    return this.connectionDao.listByProjectId(projectId)
  }

  getConnection(id: string): Promise<ConnectionRecord | null> {
    return this.connectionDao.findById(id)
  }

  async register(input: RegisterConnectionInput): Promise<ConnectionRecord> {
    const record: ConnectionRecord = {
      id: createId("conn"),
      projectId: input.projectId,
      label: input.label,
      connectionRef: input.connectionRef,
      engine: input.engine ?? "postgres",
      createdAt: new Date(),
    }
    await this.connectionDao.insert(record)
    return record
  }
}
