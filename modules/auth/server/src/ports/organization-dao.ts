import type { OrgRole } from "@thatlad/config"

import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization"

export interface IOrganizationDao {
  findById(id: string): Promise<OrganizationEntity | null>
  findBySlug(slug: string): Promise<OrganizationEntity | null>
  listAll(): Promise<OrganizationEntity[]>
  listByConsoleUserId(consoleUserId: string): Promise<OrganizationEntity[]>
  insert(organization: OrganizationEntity): Promise<void>
  addMember(member: OrganizationMemberEntity): Promise<void>
  listMembers(organizationId: string): Promise<OrganizationMemberEntity[]>
  findMemberById(memberId: string): Promise<OrganizationMemberEntity | null>
  findMemberByOrgAndUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<OrganizationMemberEntity | null>
  updateMemberRole(memberId: string, role: OrgRole): Promise<void>
  removeMember(memberId: string): Promise<void>
}
