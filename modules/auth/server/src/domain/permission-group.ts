export interface PermissionGroupEntity {
  id: string
  organizationId: string
  name: string
  description: string | null
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface PermissionGroupDetail extends PermissionGroupEntity {
  permissions: string[]
  memberIds: string[]
}
