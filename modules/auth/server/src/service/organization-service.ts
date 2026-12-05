import type { OrgRole } from "@thatlad/config"

import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization"
import type { IOrganizationDao } from "../ports/organization-dao"
import { createId } from "../utils/id"
import { slugify } from "../utils/slugify"

export interface CreateOrganizationInput {
  name: string
  ownerConsoleUserId: string
  role?: OrgRole
}

export interface InviteMemberInput {
  organizationId: string
  consoleUserId: string
  role: OrgRole
}

export type InviteMemberResult =
  | { ok: true; member: OrganizationMemberEntity }
  | {
      ok: false
      error: "ORGANIZATION_NOT_FOUND" | "MEMBER_ALREADY_EXISTS"
    }

export type MemberMutationResult =
  | { ok: true; member: OrganizationMemberEntity }
  | { ok: false; error: "MEMBER_NOT_FOUND" }

export type CreateOrganizationResult =
  | { ok: true; organization: OrganizationEntity }
  | { ok: false; error: "SLUG_TAKEN" }

export class OrganizationService {
  constructor(private readonly organizationDao: IOrganizationDao) {}

  async createOrganization(
    input: CreateOrganizationInput
  ): Promise<CreateOrganizationResult> {
    const slug = slugify(input.name)
    const existing = await this.organizationDao.findBySlug(slug)
    if (existing) {
      return { ok: false, error: "SLUG_TAKEN" }
    }

    const organization: OrganizationEntity = {
      id: createId("org"),
      name: input.name,
      slug,
      createdAt: new Date(),
    }

    await this.organizationDao.insert(organization)

    const member: OrganizationMemberEntity = {
      id: createId("orgmem"),
      organizationId: organization.id,
      consoleUserId: input.ownerConsoleUserId,
      role: input.role ?? "admin",
      createdAt: new Date(),
    }
    await this.organizationDao.addMember(member)

    return { ok: true, organization }
  }

  async getOrganization(id: string): Promise<OrganizationEntity | null> {
    return this.organizationDao.findById(id)
  }

  async listOrganizations(): Promise<OrganizationEntity[]> {
    return this.organizationDao.listAll()
  }

  async listOrganizationsForUser(
    consoleUserId: string
  ): Promise<OrganizationEntity[]> {
    return this.organizationDao.listByConsoleUserId(consoleUserId)
  }

  async listMembers(
    organizationId: string
  ): Promise<OrganizationMemberEntity[] | null> {
    const organization = await this.organizationDao.findById(organizationId)
    if (!organization) return null
    return this.organizationDao.listMembers(organizationId)
  }

  async inviteMember(input: InviteMemberInput): Promise<InviteMemberResult> {
    const organization = await this.organizationDao.findById(
      input.organizationId
    )
    if (!organization) {
      return { ok: false, error: "ORGANIZATION_NOT_FOUND" }
    }

    const existing = await this.organizationDao.findMemberByOrgAndUser(
      input.organizationId,
      input.consoleUserId
    )
    if (existing) {
      return { ok: false, error: "MEMBER_ALREADY_EXISTS" }
    }

    const member: OrganizationMemberEntity = {
      id: createId("orgmem"),
      organizationId: input.organizationId,
      consoleUserId: input.consoleUserId,
      role: input.role,
      createdAt: new Date(),
    }
    await this.organizationDao.addMember(member)
    return { ok: true, member }
  }

  async updateMemberRole(
    memberId: string,
    role: OrgRole
  ): Promise<MemberMutationResult> {
    const member = await this.organizationDao.findMemberById(memberId)
    if (!member) return { ok: false, error: "MEMBER_NOT_FOUND" }

    await this.organizationDao.updateMemberRole(memberId, role)
    return { ok: true, member: { ...member, role } }
  }

  async removeMember(
    memberId: string
  ): Promise<{ ok: true } | { ok: false; error: "MEMBER_NOT_FOUND" }> {
    const member = await this.organizationDao.findMemberById(memberId)
    if (!member) return { ok: false, error: "MEMBER_NOT_FOUND" }

    await this.organizationDao.removeMember(memberId)
    return { ok: true }
  }

  async getMember(memberId: string): Promise<OrganizationMemberEntity | null> {
    return this.organizationDao.findMemberById(memberId)
  }
}
