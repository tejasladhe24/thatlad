import { CONSOLE_PERMISSIONS, type ConsolePermission } from "@thatlad/config"

import type {
  PermissionGroupDetail,
  PermissionGroupEntity,
} from "../domain/permission-group"
import type { IOrganizationDao } from "../ports/organization-dao"
import type { IPermissionGroupDao } from "../ports/permission-group-dao"
import { createId } from "../utils/id"

export interface CreatePermissionGroupInput {
  organizationId: string
  name: string
  description?: string | null
  createdBy: string
}

export type CreatePermissionGroupResult =
  | { ok: true; group: PermissionGroupDetail }
  | { ok: false; error: "ORGANIZATION_NOT_FOUND" }

export type PermissionGroupMutationResult =
  | { ok: true; group: PermissionGroupDetail }
  | { ok: false; error: "GROUP_NOT_FOUND" | "INVALID_PERMISSIONS" }

export type AssignGroupMemberResult =
  | { ok: true; group: PermissionGroupDetail }
  | {
      ok: false
      error: "GROUP_NOT_FOUND" | "MEMBER_NOT_IN_ORG" | "NOT_GROUP_MEMBER"
    }

const CATALOG = new Set<string>(CONSOLE_PERMISSIONS)

export function isConsolePermission(value: string): value is ConsolePermission {
  return CATALOG.has(value)
}

export function validateCatalogPermissions(
  permissions: string[]
): { ok: true; permissions: string[] } | { ok: false } {
  const unique = [...new Set(permissions)]
  if (unique.some((permission) => !CATALOG.has(permission))) {
    return { ok: false }
  }
  return { ok: true, permissions: unique }
}

export class PermissionGroupService {
  constructor(
    private readonly permissionGroupDao: IPermissionGroupDao,
    private readonly organizationDao: IOrganizationDao
  ) {}

  async listByOrganization(
    organizationId: string
  ): Promise<PermissionGroupDetail[] | null> {
    const organization = await this.organizationDao.findById(organizationId)
    if (!organization) return null
    return this.permissionGroupDao.listByOrganization(organizationId)
  }

  async getDetail(groupId: string): Promise<PermissionGroupDetail | null> {
    return this.permissionGroupDao.findDetailById(groupId)
  }

  async create(
    input: CreatePermissionGroupInput
  ): Promise<CreatePermissionGroupResult> {
    const organization = await this.organizationDao.findById(
      input.organizationId
    )
    if (!organization) {
      return { ok: false, error: "ORGANIZATION_NOT_FOUND" }
    }

    const now = new Date()
    const group: PermissionGroupEntity = {
      id: createId("permgrp"),
      organizationId: input.organizationId,
      name: input.name.trim(),
      description: input.description?.trim() ? input.description.trim() : null,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    }
    await this.permissionGroupDao.insert(group)
    return {
      ok: true,
      group: { ...group, permissions: [], memberIds: [] },
    }
  }

  async update(
    groupId: string,
    patch: { name?: string; description?: string | null }
  ): Promise<PermissionGroupMutationResult> {
    const existing = await this.permissionGroupDao.findById(groupId)
    if (!existing) return { ok: false, error: "GROUP_NOT_FOUND" }

    const updated = await this.permissionGroupDao.update(groupId, {
      name: patch.name?.trim(),
      description:
        patch.description === undefined
          ? undefined
          : patch.description?.trim()
            ? patch.description.trim()
            : null,
      updatedAt: new Date(),
    })
    if (!updated) return { ok: false, error: "GROUP_NOT_FOUND" }

    const detail = await this.permissionGroupDao.findDetailById(groupId)
    if (!detail) return { ok: false, error: "GROUP_NOT_FOUND" }
    return { ok: true, group: detail }
  }

  async delete(
    groupId: string
  ): Promise<{ ok: true } | { ok: false; error: "GROUP_NOT_FOUND" }> {
    const deleted = await this.permissionGroupDao.delete(groupId)
    if (!deleted) return { ok: false, error: "GROUP_NOT_FOUND" }
    return { ok: true }
  }

  async replacePermissions(
    groupId: string,
    permissions: string[]
  ): Promise<PermissionGroupMutationResult> {
    const existing = await this.permissionGroupDao.findById(groupId)
    if (!existing) return { ok: false, error: "GROUP_NOT_FOUND" }

    const validated = validateCatalogPermissions(permissions)
    if (!validated.ok) return { ok: false, error: "INVALID_PERMISSIONS" }

    await this.permissionGroupDao.replaceRules(groupId, validated.permissions)
    await this.permissionGroupDao.update(groupId, { updatedAt: new Date() })

    const detail = await this.permissionGroupDao.findDetailById(groupId)
    if (!detail) return { ok: false, error: "GROUP_NOT_FOUND" }
    return { ok: true, group: detail }
  }

  async addMember(
    groupId: string,
    consoleUserId: string
  ): Promise<AssignGroupMemberResult> {
    const group = await this.permissionGroupDao.findById(groupId)
    if (!group) return { ok: false, error: "GROUP_NOT_FOUND" }

    const member = await this.organizationDao.findMemberByOrgAndUser(
      group.organizationId,
      consoleUserId
    )
    if (!member) return { ok: false, error: "MEMBER_NOT_IN_ORG" }

    await this.permissionGroupDao.addMember(
      groupId,
      group.organizationId,
      consoleUserId
    )
    await this.permissionGroupDao.update(groupId, { updatedAt: new Date() })

    const detail = await this.permissionGroupDao.findDetailById(groupId)
    if (!detail) return { ok: false, error: "GROUP_NOT_FOUND" }
    return { ok: true, group: detail }
  }

  async removeMember(
    groupId: string,
    consoleUserId: string
  ): Promise<AssignGroupMemberResult> {
    const group = await this.permissionGroupDao.findById(groupId)
    if (!group) return { ok: false, error: "GROUP_NOT_FOUND" }

    const removed = await this.permissionGroupDao.removeMember(
      groupId,
      consoleUserId
    )
    if (!removed) return { ok: false, error: "NOT_GROUP_MEMBER" }

    await this.permissionGroupDao.update(groupId, { updatedAt: new Date() })
    const detail = await this.permissionGroupDao.findDetailById(groupId)
    if (!detail) return { ok: false, error: "GROUP_NOT_FOUND" }
    return { ok: true, group: detail }
  }

  clearMembershipsForOrgUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<void> {
    return this.permissionGroupDao.clearMembershipsForOrgUser(
      organizationId,
      consoleUserId
    )
  }
}
