export const ORGANIZATION_EXTENSION_ID = "organization"
export const ORGANIZATION_BASE_PATH = `/ext/${ORGANIZATION_EXTENSION_ID}`

export const organizationMembersPath = `${ORGANIZATION_BASE_PATH}/members`
export const organizationPermissionGroupsPath = `${ORGANIZATION_BASE_PATH}/permission-groups`

export function organizationPermissionGroupPath(groupId: string): string {
  return `${organizationPermissionGroupsPath}/${encodeURIComponent(groupId)}`
}
