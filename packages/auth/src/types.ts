import type { OrgRole, WorkspaceRole } from "@thatlad/config"

/** Plane A — console identity */
export interface ConsoleUser {
  id: string
  email: string
  name: string | null
  /** Platform Super admin — crosses all Organizations (not an OrgRole). */
  superAdmin: boolean
  createdAt: string
}

export interface Organization {
  id: string
  name: string
  slug: string
  createdAt: string
}

export interface OrganizationMember {
  id: string
  organizationId: string
  consoleUserId: string
  role: OrgRole
  name: string | null
  email: string | null
  createdAt: string
}

export interface PermissionGroup {
  id: string
  organizationId: string
  name: string
  description: string | null
  createdBy: string
  permissions: string[]
  memberIds: string[]
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  organizationId: string
  name: string
  slug: string
  modules: string[]
  createdAt: string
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
  id: string
  workspaceId: string
  userId: string
  role: WorkspaceRole
  createdAt: string
}

export interface AuthClientOptions {
  platformUrl: string
  /** Project API token for Plane B / runtime calls */
  projectToken?: string
  /** Console session token for Plane A calls (Bearer override) */
  consoleSessionToken?: string
  /** Cookie header for Node smokes / non-browser callers */
  cookie?: string
}
