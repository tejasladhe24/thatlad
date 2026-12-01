import type {
  OrganizationEntity,
  OrganizationMemberEntity,
} from "../domain/organization.ts"
import type { IOrganizationDao } from "../ports/organization-dao.ts"

/** In-memory DAO for Phase 0 — replace with Drizzle DAO in Phase 2. */
export class MemoryOrganizationDao implements IOrganizationDao {
  private readonly organizations = new Map<string, OrganizationEntity>()
  private readonly members: OrganizationMemberEntity[] = []

  async findById(id: string): Promise<OrganizationEntity | null> {
    return this.organizations.get(id) ?? null
  }

  async listAll(): Promise<OrganizationEntity[]> {
    return [...this.organizations.values()]
  }

  async insert(organization: OrganizationEntity): Promise<void> {
    this.organizations.set(organization.id, organization)
  }

  async addMember(member: OrganizationMemberEntity): Promise<void> {
    this.members.push(member)
  }
}
