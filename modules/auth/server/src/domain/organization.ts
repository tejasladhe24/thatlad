import type { OrgRole } from "@thatlad/config"

export interface OrganizationEntity {
  id: string
  name: string
  slug: string
  createdAt: Date
}

export interface OrganizationMemberEntity {
  id: string
  organizationId: string
  consoleUserId: string
  role: OrgRole
  createdAt: Date
}
