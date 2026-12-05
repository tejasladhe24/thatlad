import type { IOrganizationDao } from "../ports/organization-dao"

/** Actor for Plane A authorization (from ConsoleUser session). */
export interface ConsoleActor {
  consoleUserId: string
  superAdmin: boolean
}

export type AuthzResult = { ok: true } | { ok: false; error: "FORBIDDEN" }

/**
 * Organization access rules: Super admin bypasses membership;
 * otherwise require membership (access) or OrgRole admin (admin actions).
 */
export class ConsoleAuthzService {
  constructor(private readonly organizationDao: IOrganizationDao) {}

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
}
