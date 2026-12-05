import type {
  PermissionGroupDetail,
  PermissionGroupEntity,
} from "../domain/permission-group"

export interface IPermissionGroupDao {
  insert(group: PermissionGroupEntity): Promise<void>
  findById(id: string): Promise<PermissionGroupEntity | null>
  findDetailById(id: string): Promise<PermissionGroupDetail | null>
  listByOrganization(organizationId: string): Promise<PermissionGroupDetail[]>
  update(
    id: string,
    patch: {
      name?: string
      description?: string | null
      updatedAt: Date
    }
  ): Promise<PermissionGroupEntity | null>
  delete(id: string): Promise<boolean>
  replaceRules(groupId: string, permissions: string[]): Promise<void>
  listRules(groupId: string): Promise<string[]>
  addMember(
    groupId: string,
    organizationId: string,
    consoleUserId: string
  ): Promise<void>
  removeMember(groupId: string, consoleUserId: string): Promise<boolean>
  listMemberIds(groupId: string): Promise<string[]>
  listPermissionsForUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<string[]>
  clearMembershipsForOrgUser(
    organizationId: string,
    consoleUserId: string
  ): Promise<void>
}
