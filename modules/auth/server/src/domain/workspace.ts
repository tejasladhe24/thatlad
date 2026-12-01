import type { WorkspaceRole } from "@thatlad/config"

export interface WorkspaceEntity {
  id: string
  projectId: string
  name: string
  slug: string
  createdAt: Date
}

export interface WorkspaceMembershipEntity {
  id: string
  workspaceId: string
  userId: string
  role: WorkspaceRole
  createdAt: Date
}
