import { eq } from "drizzle-orm"

import type { ConsoleDb } from "@thatlad/platform-db"
import { connectionRefs } from "@thatlad/platform-db/schema"

import type { ConnectionRecord, IConnectionDao } from "../ports/connection-dao"

export class DrizzleConnectionDao implements IConnectionDao {
  constructor(private readonly db: ConsoleDb) {}

  async findById(id: string): Promise<ConnectionRecord | null> {
    const [row] = await this.db
      .select()
      .from(connectionRefs)
      .where(eq(connectionRefs.id, id))
      .limit(1)
    return row ? toRecord(row) : null
  }

  async listByProjectId(projectId: string): Promise<ConnectionRecord[]> {
    const rows = await this.db
      .select()
      .from(connectionRefs)
      .where(eq(connectionRefs.projectId, projectId))
    return rows.map(toRecord)
  }

  async insert(record: ConnectionRecord): Promise<void> {
    await this.db.insert(connectionRefs).values({
      id: record.id,
      projectId: record.projectId,
      label: record.label,
      engine: record.engine,
      connectionRef: record.connectionRef,
      createdAt: record.createdAt,
    })
  }
}

function toRecord(row: typeof connectionRefs.$inferSelect): ConnectionRecord {
  if (row.engine !== "postgres") {
    throw new Error(`Unsupported connection engine: ${row.engine}`)
  }
  return {
    id: row.id,
    projectId: row.projectId,
    label: row.label,
    connectionRef: row.connectionRef,
    engine: "postgres",
    createdAt: row.createdAt,
  }
}
