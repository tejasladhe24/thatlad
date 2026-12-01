import { eq } from "drizzle-orm"

import type { ConsoleDb } from "@thatlad/platform-db"
import { organizationMembers, organizations } from "@thatlad/platform-db/schema"

import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization"
import type { IOrganizationDao } from "../ports/organization-dao"

export class DrizzleOrganizationDao implements IOrganizationDao {
  constructor(private readonly db: ConsoleDb) {}

  async findById(id: string): Promise<OrganizationEntity | null> {
    const [row] = await this.db
      .select()
      .from(organizations)
      .where(eq(organizations.id, id))
      .limit(1)
    return row ? toOrganization(row) : null
  }

  async listAll(): Promise<OrganizationEntity[]> {
    const rows = await this.db.select().from(organizations)
    return rows.map(toOrganization)
  }

  async insert(organization: OrganizationEntity): Promise<void> {
    await this.db.insert(organizations).values({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      createdAt: organization.createdAt,
    })
  }

  async addMember(member: OrganizationMemberEntity): Promise<void> {
    await this.db.insert(organizationMembers).values({
      id: member.id,
      organizationId: member.organizationId,
      consoleUserId: member.consoleUserId,
      role: member.role,
      createdAt: member.createdAt,
    })
  }
}

function toOrganization(
  row: typeof organizations.$inferSelect
): OrganizationEntity {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    createdAt: row.createdAt,
  }
}
