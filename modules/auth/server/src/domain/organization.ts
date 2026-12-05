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
  /** ConsoleUser display name (joined from auth user). */
  name: string | null
  /** ConsoleUser email (joined from auth user). */
  email: string | null
  createdAt: Date
}
