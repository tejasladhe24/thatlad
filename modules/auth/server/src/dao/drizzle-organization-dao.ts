import { and, eq } from "drizzle-orm"

import type { OrgRole } from "@thatlad/config"
import type { ConsoleDb } from "@thatlad/platform-db"
import {
  organizationMembers,
  organizations,
  user,
} from "@thatlad/platform-db/schema"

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

  async findBySlug(slug: string): Promise<OrganizationEntity | null> {
    const [row] = await this.db
      .select()
      .from(organizations)
      .where(eq(organizations.slug, slug))
      .limit(1)
    return row ? toOrganization(row) : null
  }

  async listAll(): Promise<OrganizationEntity[]> {
    const rows = await this.db.select().from(organizations)
    return rows.map(toOrganization)
  }

  async listByConsoleUserId(
    consoleUserId: string
  ): Promise<OrganizationEntity[]> {
    const rows = await this.db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        createdAt: organizations.createdAt,
      })
      .from(organizations)
      .innerJoin(
        organizationMembers,
        eq(organizationMembers.organizationId, organizations.id)
      )
      .where(eq(organizationMembers.consoleUserId, consoleUserId))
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

  async listMembers(
    organizationId: string
  ): Promise<OrganizationMemberEntity[]> {
    const rows = await this.db
      .select({
        id: organizationMembers.id,
        organizationId: organizationMembers.organizationId,
        consoleUserId: organizationMembers.consoleUserId,
        role: organizationMembers.role,
        createdAt: organizationMembers.createdAt,
        name: user.name,
        email: user.email,
      })
      .from(organizationMembers)
      .leftJoin(user, eq(user.id, organizationMembers.consoleUserId))
      .where(eq(organizationMembers.organizationId, organizationId))
    return rows.map(toMember)
  }

  async findMemberById(
    memberId: string
  ): Promise<OrganizationMemberEntity | null> {
    const [row] = await this.db
      .select({
        id: organizationMembers.id,
        organizationId: organizationMembers.organizationId,
        consoleUserId: organizationMembers.consoleUserId,
        role: organizationMembers.role,
        createdAt: organizationMembers.createdAt,
        name: user.name,
        email: user.email,
      })
      .from(organizationMembers)
      .leftJoin(user, eq(user.id, organizationMembers.consoleUserId))
      .where(eq(organizationMembers.id, memberId))
      .limit(1)
    return row ? toMember(row) : null
  }

  async findMemberByOrgAndUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<OrganizationMemberEntity | null> {
    const [row] = await this.db
      .select({
        id: organizationMembers.id,
        organizationId: organizationMembers.organizationId,
        consoleUserId: organizationMembers.consoleUserId,
        role: organizationMembers.role,
        createdAt: organizationMembers.createdAt,
        name: user.name,
        email: user.email,
      })
      .from(organizationMembers)
      .leftJoin(user, eq(user.id, organizationMembers.consoleUserId))
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.consoleUserId, consoleUserId)
        )
      )
      .limit(1)
    return row ? toMember(row) : null
  }

  async updateMemberRole(memberId: string, role: OrgRole): Promise<void> {
    await this.db
      .update(organizationMembers)
      .set({ role })
      .where(eq(organizationMembers.id, memberId))
  }

  async removeMember(memberId: string): Promise<void> {
    await this.db
      .delete(organizationMembers)
      .where(eq(organizationMembers.id, memberId))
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

function toMember(row: {
  id: string
  organizationId: string
  consoleUserId: string
  role: OrgRole
  createdAt: Date
  name: string | null
  email: string | null
}): OrganizationMemberEntity {
  return {
    id: row.id,
    organizationId: row.organizationId,
    consoleUserId: row.consoleUserId,
    role: row.role,
    name: row.name,
    email: row.email,
    createdAt: row.createdAt,
  }
}
