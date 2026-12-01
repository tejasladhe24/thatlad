import type { OrgRole, WorkspaceRole } from "@thatlad/config"

/** Plane A — console identity */
export interface ConsoleUser {
  id: string
  email: string
  name: string | null
  createdAt: string
}

export interface Organization {
  id: string
  name: string
  slug: string
  createdAt: string
}

export interface OrganizationMember {
  organizationId: string
  consoleUserId: string
  role: OrgRole
}

export interface ProjectRef {
  id: string
  organizationId: string
  name: string
  slug: string
}

/** Plane B — application identity */
export interface Workspace {
  id: string
  projectId: string
  name: string
  slug: string
  createdAt: string
}

export interface AppUser {
  id: string
  projectId: string
  email: string
  name: string | null
  createdAt: string
}

export interface WorkspaceMembership {
  workspaceId: string
  userId: string
  role: WorkspaceRole
}

export interface AuthClientOptions {
  platformUrl: string
  /** Project API token for Plane B / runtime calls */
  projectToken?: string
  /** Console session token for Plane A calls */
  consoleSessionToken?: string
}
