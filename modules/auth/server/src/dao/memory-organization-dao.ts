import type { OrgRole } from "@thatlad/config"

import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization"
import type { IOrganizationDao } from "../ports/organization-dao"

/** In-memory DAO — kept for port completeness; composition uses Drizzle. */
export class MemoryOrganizationDao implements IOrganizationDao {
  private readonly organizations = new Map<string, OrganizationEntity>()
  private readonly members: OrganizationMemberEntity[] = []

  async findById(id: string): Promise<OrganizationEntity | null> {
    return this.organizations.get(id) ?? null
  }

  async findBySlug(slug: string): Promise<OrganizationEntity | null> {
    return (
      [...this.organizations.values()].find((org) => org.slug === slug) ?? null
    )
  }

  async listAll(): Promise<OrganizationEntity[]> {
    return [...this.organizations.values()]
  }

  async listByConsoleUserId(
    consoleUserId: string
  ): Promise<OrganizationEntity[]> {
    const orgIds = new Set(
      this.members
        .filter((member) => member.consoleUserId === consoleUserId)
        .map((member) => member.organizationId)
    )
    return [...this.organizations.values()].filter((org) => orgIds.has(org.id))
  }

  async insert(organization: OrganizationEntity): Promise<void> {
    this.organizations.set(organization.id, organization)
  }

  async addMember(member: OrganizationMemberEntity): Promise<void> {
    this.members.push(member)
  }

  async listMembers(
    organizationId: string
  ): Promise<OrganizationMemberEntity[]> {
    return this.members.filter(
      (member) => member.organizationId === organizationId
    )
  }

  async findMemberById(
    memberId: string
  ): Promise<OrganizationMemberEntity | null> {
    return this.members.find((member) => member.id === memberId) ?? null
  }

  async findMemberByOrgAndUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<OrganizationMemberEntity | null> {
    return (
      this.members.find(
        (member) =>
          member.organizationId === organizationId &&
          member.consoleUserId === consoleUserId
      ) ?? null
    )
  }

  async updateMemberRole(memberId: string, role: OrgRole): Promise<void> {
    const member = this.members.find((item) => item.id === memberId)
    if (member) member.role = role
  }

  async removeMember(memberId: string): Promise<void> {
    const index = this.members.findIndex((member) => member.id === memberId)
    if (index >= 0) this.members.splice(index, 1)
  }
}
