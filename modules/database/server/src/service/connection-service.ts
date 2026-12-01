import type {
  ConnectionRecord,
  IConnectionDao,
} from "../ports/connection-dao.ts"

export class ConnectionService {
  constructor(private readonly connectionDao: IConnectionDao) {}

  listConnections(projectId: string): Promise<ConnectionRecord[]> {
    return this.connectionDao.listByProjectId(projectId)
  }
}
