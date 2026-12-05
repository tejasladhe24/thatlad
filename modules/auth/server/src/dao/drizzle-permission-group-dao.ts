import { and, eq, inArray } from "drizzle-orm"

import type { ConsoleDb } from "@thatlad/platform-db"
import {
  permissionGroupMembers,
  permissionGroupRules,
  permissionGroups,
} from "@thatlad/platform-db/schema"

import type {
  PermissionGroupDetail,
  PermissionGroupEntity,
} from "../domain/permission-group"
import type { IPermissionGroupDao } from "../ports/permission-group-dao"

export class DrizzlePermissionGroupDao implements IPermissionGroupDao {
  constructor(private readonly db: ConsoleDb) {}

  async insert(group: PermissionGroupEntity): Promise<void> {
    await this.db.insert(permissionGroups).values({
      id: group.id,
      organizationId: group.organizationId,
      name: group.name,
      description: group.description,
      createdBy: group.createdBy,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    })
  }

  async findById(id: string): Promise<PermissionGroupEntity | null> {
    const [row] = await this.db
      .select()
      .from(permissionGroups)
      .where(eq(permissionGroups.id, id))
      .limit(1)
    return row ? toGroup(row) : null
  }

  async findDetailById(id: string): Promise<PermissionGroupDetail | null> {
    const group = await this.findById(id)
    if (!group) return null
    const [permissions, memberIds] = await Promise.all([
      this.listRules(id),
      this.listMemberIds(id),
    ])
    return { ...group, permissions, memberIds }
  }

  async listByOrganization(
    organizationId: string
  ): Promise<PermissionGroupDetail[]> {
    const rows = await this.db
      .select()
      .from(permissionGroups)
      .where(eq(permissionGroups.organizationId, organizationId))

    if (rows.length === 0) return []

    const groupIds = rows.map((row) => row.id)
    const [ruleRows, memberRows] = await Promise.all([
      this.db
        .select()
        .from(permissionGroupRules)
        .where(inArray(permissionGroupRules.groupId, groupIds)),
      this.db
        .select()
        .from(permissionGroupMembers)
        .where(inArray(permissionGroupMembers.groupId, groupIds)),
    ])

    return rows.map((row) => {
      const group = toGroup(row)
      return {
        ...group,
        permissions: ruleRows
          .filter((rule) => rule.groupId === group.id)
          .map((rule) => rule.permission),
        memberIds: memberRows
          .filter((member) => member.groupId === group.id)
          .map((member) => member.consoleUserId),
      }
    })
  }

  async update(
    id: string,
    patch: {
      name?: string
      description?: string | null
      updatedAt: Date
    }
  ): Promise<PermissionGroupEntity | null> {
    const values: {
      name?: string
      description?: string | null
      updatedAt: Date
    } = { updatedAt: patch.updatedAt }
    if (patch.name !== undefined) values.name = patch.name
    if (patch.description !== undefined) values.description = patch.description

    const [row] = await this.db
      .update(permissionGroups)
      .set(values)
      .where(eq(permissionGroups.id, id))
      .returning()
    return row ? toGroup(row) : null
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(permissionGroups)
      .where(eq(permissionGroups.id, id))
      .returning({ id: permissionGroups.id })
    return deleted.length > 0
  }

  async replaceRules(groupId: string, permissions: string[]): Promise<void> {
    await this.db
      .delete(permissionGroupRules)
      .where(eq(permissionGroupRules.groupId, groupId))
    if (permissions.length === 0) return
    await this.db.insert(permissionGroupRules).values(
      permissions.map((permission) => ({
        groupId,
        permission,
      }))
    )
  }

  async listRules(groupId: string): Promise<string[]> {
    const rows = await this.db
      .select({ permission: permissionGroupRules.permission })
      .from(permissionGroupRules)
      .where(eq(permissionGroupRules.groupId, groupId))
    return rows.map((row) => row.permission)
  }

  async addMember(
    groupId: string,
    organizationId: string,
    consoleUserId: string
  ): Promise<void> {
    await this.db
      .insert(permissionGroupMembers)
      .values({ groupId, organizationId, consoleUserId })
      .onConflictDoNothing()
  }

  async removeMember(groupId: string, consoleUserId: string): Promise<boolean> {
    const deleted = await this.db
      .delete(permissionGroupMembers)
      .where(
        and(
          eq(permissionGroupMembers.groupId, groupId),
          eq(permissionGroupMembers.consoleUserId, consoleUserId)
        )
      )
      .returning({ groupId: permissionGroupMembers.groupId })
    return deleted.length > 0
  }

  async listMemberIds(groupId: string): Promise<string[]> {
    const rows = await this.db
      .select({ consoleUserId: permissionGroupMembers.consoleUserId })
      .from(permissionGroupMembers)
      .where(eq(permissionGroupMembers.groupId, groupId))
    return rows.map((row) => row.consoleUserId)
  }

  async listPermissionsForUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<string[]> {
    const memberships = await this.db
      .select({ groupId: permissionGroupMembers.groupId })
      .from(permissionGroupMembers)
      .where(
        and(
          eq(permissionGroupMembers.organizationId, organizationId),
          eq(permissionGroupMembers.consoleUserId, consoleUserId)
        )
      )
    if (memberships.length === 0) return []

    const groupIds = memberships.map((row) => row.groupId)
    const rules = await this.db
      .select({ permission: permissionGroupRules.permission })
      .from(permissionGroupRules)
      .where(inArray(permissionGroupRules.groupId, groupIds))

    return [...new Set(rules.map((row) => row.permission))]
  }

  async clearMembershipsForOrgUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<void> {
    await this.db
      .delete(permissionGroupMembers)
      .where(
        and(
          eq(permissionGroupMembers.organizationId, organizationId),
          eq(permissionGroupMembers.consoleUserId, consoleUserId)
        )
      )
  }
}

function toGroup(
  row: typeof permissionGroups.$inferSelect
): PermissionGroupEntity {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    description: row.description ?? null,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}
