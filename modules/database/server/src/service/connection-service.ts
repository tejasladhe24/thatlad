import type { ConnectionRecord, IConnectionDao } from "../ports/connection-dao"
import type { ISecretVault } from "../ports/secret-vault"
import { createId } from "../utils/id"

export interface RegisterConnectionInput {
  projectId: string
  label: string
  connectionUrl: string
  engine?: "postgres"
}

export class ConnectionService {
  constructor(
    private readonly connectionDao: IConnectionDao,
    private readonly secretVault: ISecretVault
  ) {}

  listConnections(projectId: string): Promise<ConnectionRecord[]> {
    return this.connectionDao.listByProjectId(projectId)
  }

  getConnection(id: string): Promise<ConnectionRecord | null> {
    return this.connectionDao.findById(id)
  }

  async register(input: RegisterConnectionInput): Promise<ConnectionRecord> {
    const connectionRef = await this.secretVault.storeSecret(
      input.connectionUrl
    )
    const record: ConnectionRecord = {
      id: createId("conn"),
      projectId: input.projectId,
      label: input.label,
      connectionRef,
      engine: input.engine ?? "postgres",
      createdAt: new Date(),
    }
    await this.connectionDao.insert(record)
    return record
  }

  async resolveConnectionUrl(id: string): Promise<string | null> {
    const record = await this.connectionDao.findById(id)
    if (!record) return null
    return this.secretVault.resolveSecret(record.connectionRef)
  }
}
