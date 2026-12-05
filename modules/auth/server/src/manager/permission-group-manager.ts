import type { PermissionGroupDetail } from "../domain/permission-group"
import type { GatedResult } from "./auth-manager"
import type {
  ConsoleActor,
  ConsoleAuthzService,
} from "../service/console-authz-service"
import type { PermissionGroupService } from "../service/permission-group-service"

export class PermissionGroupManager {
  constructor(
    private readonly permissionGroupService: PermissionGroupService,
    private readonly consoleAuthz: ConsoleAuthzService
  ) {}

  async list(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<GatedResult<PermissionGroupDetail[] | null>> {
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value:
        await this.permissionGroupService.listByOrganization(organizationId),
    }
  }

  async get(
    actor: ConsoleActor,
    groupId: string
  ): Promise<GatedResult<PermissionGroupDetail | null>> {
    const group = await this.permissionGroupService.getDetail(groupId)
    if (!group) return { ok: true, value: null }
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      group.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return { ok: true, value: group }
  }

  async create(
    actor: ConsoleActor,
    input: {
      organizationId: string
      name: string
      description?: string | null
    }
  ): Promise<
    GatedResult<
      | { ok: true; group: PermissionGroupDetail }
      | { ok: false; error: "ORGANIZATION_NOT_FOUND" }
    >
  > {
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      input.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.permissionGroupService.create({
        ...input,
        createdBy: actor.consoleUserId,
      }),
    }
  }

  async update(
    actor: ConsoleActor,
    groupId: string,
    patch: { name?: string; description?: string | null }
  ): Promise<
    GatedResult<
      | { ok: true; group: PermissionGroupDetail }
      | { ok: false; error: "GROUP_NOT_FOUND" | "INVALID_PERMISSIONS" }
    >
  > {
    const existing = await this.permissionGroupService.getDetail(groupId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "GROUP_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.permissionGroupService.update(groupId, patch),
    }
  }

  async delete(
    actor: ConsoleActor,
    groupId: string
  ): Promise<
    GatedResult<{ ok: true } | { ok: false; error: "GROUP_NOT_FOUND" }>
  > {
    const existing = await this.permissionGroupService.getDetail(groupId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "GROUP_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.permissionGroupService.delete(groupId),
    }
  }

  async replacePermissions(
    actor: ConsoleActor,
    groupId: string,
    permissions: string[]
  ): Promise<
    GatedResult<
      | { ok: true; group: PermissionGroupDetail }
      | { ok: false; error: "GROUP_NOT_FOUND" | "INVALID_PERMISSIONS" }
    >
  > {
    const existing = await this.permissionGroupService.getDetail(groupId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "GROUP_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.permissionGroupService.replacePermissions(
        groupId,
        permissions
      ),
    }
  }

  async addMember(
    actor: ConsoleActor,
    groupId: string,
    consoleUserId: string
  ): Promise<
    GatedResult<
      | { ok: true; group: PermissionGroupDetail }
      | {
          ok: false
          error: "GROUP_NOT_FOUND" | "MEMBER_NOT_IN_ORG" | "NOT_GROUP_MEMBER"
        }
    >
  > {
    const existing = await this.permissionGroupService.getDetail(groupId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "GROUP_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.permissionGroupService.addMember(
        groupId,
        consoleUserId
      ),
    }
  }

  async removeMember(
    actor: ConsoleActor,
    groupId: string,
    consoleUserId: string
  ): Promise<
    GatedResult<
      | { ok: true; group: PermissionGroupDetail }
      | {
          ok: false
          error: "GROUP_NOT_FOUND" | "MEMBER_NOT_IN_ORG" | "NOT_GROUP_MEMBER"
        }
    >
  > {
    const existing = await this.permissionGroupService.getDetail(groupId)
    if (!existing) {
      return { ok: true, value: { ok: false, error: "GROUP_NOT_FOUND" } }
    }
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      existing.organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.permissionGroupService.removeMember(
        groupId,
        consoleUserId
      ),
    }
  }

  async getMyPermissions(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<GatedResult<string[] | null>> {
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.consoleAuthz.resolveEffectivePermissions(
        actor,
        organizationId
      ),
    }
  }

  async getMemberPermissions(
    actor: ConsoleActor,
    organizationId: string,
    consoleUserId: string
  ): Promise<GatedResult<string[] | null>> {
    const access = await this.consoleAuthz.requireOrgAdmin(
      actor,
      organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    return {
      ok: true,
      value: await this.consoleAuthz.resolveEffectivePermissions(
        { consoleUserId, superAdmin: false },
        organizationId
      ),
    }
  }

  async checkPermission(
    actor: ConsoleActor,
    organizationId: string,
    permission: string
  ): Promise<GatedResult<{ allowed: boolean }>> {
    const access = await this.consoleAuthz.requireOrgAccess(
      actor,
      organizationId
    )
    if (!access.ok) return { ok: false, error: "FORBIDDEN" }
    const result = await this.consoleAuthz.requirePermission(
      actor,
      organizationId,
      permission
    )
    return { ok: true, value: { allowed: result.ok } }
  }
}
