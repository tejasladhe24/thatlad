import { AUTH_ERROR_CODES } from "../constants/errors"
import type { PermissionGroupDetail } from "../domain/permission-group"
import type { PermissionGroupManager } from "../manager/permission-group-manager"
import type { ConsoleSession } from "../ports/console-session"
import type { ConsoleActor } from "../service/console-authz-service"
import type { JsonResult } from "./auth-controller"

function actorFromSession(session: ConsoleSession): ConsoleActor {
  return {
    consoleUserId: session.userId,
    superAdmin: session.superAdmin,
  }
}

function forbidden(): JsonResult {
  return { status: 403, body: { error: AUTH_ERROR_CODES.FORBIDDEN } }
}

function serializeGroup(group: PermissionGroupDetail): Record<string, unknown> {
  return {
    id: group.id,
    organizationId: group.organizationId,
    name: group.name,
    description: group.description,
    createdBy: group.createdBy,
    permissions: group.permissions,
    memberIds: group.memberIds,
    createdAt: group.createdAt.toISOString(),
    updatedAt: group.updatedAt.toISOString(),
  }
}

export class PermissionGroupController {
  constructor(private readonly manager: PermissionGroupManager) {}

  async list(
    session: ConsoleSession,
    organizationId: string
  ): Promise<JsonResult> {
    const gated = await this.manager.list(
      actorFromSession(session),
      organizationId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }
    return {
      status: 200,
      body: { items: gated.value.map(serializeGroup) },
    }
  }

  async get(session: ConsoleSession, groupId: string): Promise<JsonResult> {
    const gated = await this.manager.get(actorFromSession(session), groupId)
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PERMISSION_GROUP_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeGroup(gated.value) }
  }

  async create(
    session: ConsoleSession,
    organizationId: string,
    input: { name?: string; description?: string | null }
  ): Promise<JsonResult> {
    if (!input.name?.trim()) {
      return { status: 400, body: { error: "name is required" } }
    }
    const gated = await this.manager.create(actorFromSession(session), {
      organizationId,
      name: input.name,
      description: input.description,
    })
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }
    return { status: 201, body: serializeGroup(gated.value.group) }
  }

  async update(
    session: ConsoleSession,
    groupId: string,
    input: { name?: string; description?: string | null }
  ): Promise<JsonResult> {
    const gated = await this.manager.update(
      actorFromSession(session),
      groupId,
      input
    )
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PERMISSION_GROUP_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeGroup(gated.value.group) }
  }

  async delete(session: ConsoleSession, groupId: string): Promise<JsonResult> {
    const gated = await this.manager.delete(actorFromSession(session), groupId)
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PERMISSION_GROUP_NOT_FOUND },
      }
    }
    return { status: 200, body: { ok: true } }
  }

  async replacePermissions(
    session: ConsoleSession,
    groupId: string,
    permissions: string[]
  ): Promise<JsonResult> {
    const gated = await this.manager.replacePermissions(
      actorFromSession(session),
      groupId,
      permissions
    )
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      if (gated.value.error === "INVALID_PERMISSIONS") {
        return { status: 400, body: { error: AUTH_ERROR_CODES.INVALID_INPUT } }
      }
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PERMISSION_GROUP_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeGroup(gated.value.group) }
  }

  async addMember(
    session: ConsoleSession,
    groupId: string,
    consoleUserId: string
  ): Promise<JsonResult> {
    if (!consoleUserId.trim()) {
      return { status: 400, body: { error: "consoleUserId is required" } }
    }
    const gated = await this.manager.addMember(
      actorFromSession(session),
      groupId,
      consoleUserId.trim()
    )
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      if (gated.value.error === "MEMBER_NOT_IN_ORG") {
        return { status: 400, body: { error: AUTH_ERROR_CODES.INVALID_INPUT } }
      }
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PERMISSION_GROUP_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeGroup(gated.value.group) }
  }

  async removeMember(
    session: ConsoleSession,
    groupId: string,
    consoleUserId: string
  ): Promise<JsonResult> {
    const gated = await this.manager.removeMember(
      actorFromSession(session),
      groupId,
      consoleUserId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value.ok) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PERMISSION_GROUP_NOT_FOUND },
      }
    }
    return { status: 200, body: serializeGroup(gated.value.group) }
  }

  async getMyPermissions(
    session: ConsoleSession,
    organizationId: string
  ): Promise<JsonResult> {
    const gated = await this.manager.getMyPermissions(
      actorFromSession(session),
      organizationId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }
    return { status: 200, body: { permissions: gated.value } }
  }

  async getMemberPermissions(
    session: ConsoleSession,
    organizationId: string,
    consoleUserId: string
  ): Promise<JsonResult> {
    const gated = await this.manager.getMemberPermissions(
      actorFromSession(session),
      organizationId,
      consoleUserId
    )
    if (!gated.ok) return forbidden()
    if (!gated.value) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.MEMBER_NOT_FOUND },
      }
    }
    return { status: 200, body: { permissions: gated.value } }
  }

  async checkPermission(
    session: ConsoleSession,
    organizationId: string,
    permission: string
  ): Promise<JsonResult> {
    if (!permission.trim()) {
      return { status: 400, body: { error: "permission is required" } }
    }
    const gated = await this.manager.checkPermission(
      actorFromSession(session),
      organizationId,
      permission.trim()
    )
    if (!gated.ok) return forbidden()
    return { status: 200, body: gated.value }
  }
}
