import {
  MEMBER_DEFAULT_PERMISSIONS,
  PERMISSION_WILDCARD,
} from "@thatlad/config"

import type { IOrganizationDao } from "../ports/organization-dao"
import type { IPermissionGroupDao } from "../ports/permission-group-dao"

/** Actor for Plane A authorization (from ConsoleUser session). */
export interface ConsoleActor {
  consoleUserId: string
  superAdmin: boolean
}

export type AuthzResult = { ok: true } | { ok: false; error: "FORBIDDEN" }

/**
 * Organization access rules: Super admin bypasses membership;
 * otherwise require membership (access) or OrgRole admin (admin actions).
 * Feature gates use OrgRole defaults ∪ permission-group union.
 */
export class ConsoleAuthzService {
  constructor(
    private readonly organizationDao: IOrganizationDao,
    private readonly permissionGroupDao: IPermissionGroupDao
  ) {}

  async requireOrgAccess(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<AuthzResult> {
    if (actor.superAdmin) return { ok: true }
    const member = await this.organizationDao.findMemberByOrgAndUser(
      organizationId,
      actor.consoleUserId
    )
    if (!member) return { ok: false, error: "FORBIDDEN" }
    return { ok: true }
  }

  async requireOrgAdmin(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<AuthzResult> {
    if (actor.superAdmin) return { ok: true }
    const member = await this.organizationDao.findMemberByOrgAndUser(
      organizationId,
      actor.consoleUserId
    )
    if (!member || member.role !== "admin") {
      return { ok: false, error: "FORBIDDEN" }
    }
    return { ok: true }
  }

  async resolveEffectivePermissions(
    actor: ConsoleActor,
    organizationId: string
  ): Promise<string[] | null> {
    if (actor.superAdmin) return [PERMISSION_WILDCARD]

    const member = await this.organizationDao.findMemberByOrgAndUser(
      organizationId,
      actor.consoleUserId
    )
    if (!member) return null

    if (member.role === "admin") return [PERMISSION_WILDCARD]

    const groupPermissions =
      await this.permissionGroupDao.listPermissionsForUser(
        organizationId,
        actor.consoleUserId
      )
    return [...new Set([...MEMBER_DEFAULT_PERMISSIONS, ...groupPermissions])]
  }

  async requirePermission(
    actor: ConsoleActor,
    organizationId: string,
    permission: string
  ): Promise<AuthzResult> {
    const effective = await this.resolveEffectivePermissions(
      actor,
      organizationId
    )
    if (!effective) return { ok: false, error: "FORBIDDEN" }
    if (effective.includes(PERMISSION_WILDCARD)) return { ok: true }
    if (effective.includes(permission)) return { ok: true }
    return { ok: false, error: "FORBIDDEN" }
  }
}
