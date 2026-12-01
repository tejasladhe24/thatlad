import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization.ts"

export interface IOrganizationDao {
  findById(id: string): Promise<OrganizationEntity | null>
  listAll(): Promise<OrganizationEntity[]>
  insert(organization: OrganizationEntity): Promise<void>
  addMember(member: OrganizationMemberEntity): Promise<void>
}
