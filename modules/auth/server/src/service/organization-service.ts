import type { OrgRole } from "@thatlad/config"

import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization.ts"
import type { IOrganizationDao } from "../ports/organization-dao.ts"
import { createId } from "../utils/id.ts"
import { slugify } from "../utils/slugify.ts"

export interface CreateOrganizationInput {
  name: string
  ownerConsoleUserId: string
  role?: OrgRole
}

export class OrganizationService {
  constructor(private readonly organizationDao: IOrganizationDao) {}

  async createOrganization(
    input: CreateOrganizationInput
  ): Promise<OrganizationEntity> {
    const organization: OrganizationEntity = {
      id: createId("org"),
      name: input.name,
      slug: slugify(input.name),
      createdAt: new Date(),
    }

    await this.organizationDao.insert(organization)

    const member: OrganizationMemberEntity = {
      id: createId("orgmem"),
      organizationId: organization.id,
      consoleUserId: input.ownerConsoleUserId,
      role: input.role ?? "owner",
      createdAt: new Date(),
    }
    await this.organizationDao.addMember(member)

    return organization
  }

  async getOrganization(id: string): Promise<OrganizationEntity | null> {
    return this.organizationDao.findById(id)
  }

  async listOrganizations(): Promise<OrganizationEntity[]> {
    return this.organizationDao.listAll()
  }
}
