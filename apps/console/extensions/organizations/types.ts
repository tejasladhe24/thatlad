import type { OrgRole } from "@thatlad/config"

export type MemberSort = "user_asc" | "user_desc" | "role_asc" | "joined_desc"

export type MemberFilterState = {
  query: string
  roles: OrgRole[]
  sort: MemberSort
}

export const MEMBER_SORT_OPTIONS: { value: MemberSort; label: string }[] = [
  { value: "user_asc", label: "User A–Z" },
  { value: "user_desc", label: "User Z–A" },
  { value: "role_asc", label: "Role" },
  { value: "joined_desc", label: "Joined (newest)" },
]

export type PermissionGroupSort =
  "name_asc" | "name_desc" | "updated_desc" | "members_desc"

export type PermissionGroupFilterState = {
  query: string
  hasMembers: "any" | "yes" | "no"
  sort: PermissionGroupSort
}

export const PERMISSION_GROUP_SORT_OPTIONS: {
  value: PermissionGroupSort
  label: string
}[] = [
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
  { value: "updated_desc", label: "Updated (newest)" },
  { value: "members_desc", label: "Most members" },
]

export type PermissionCatalogSort =
  | "name_asc"
  | "name_desc"
  | "selected_first"

export type PermissionCatalogFilterState = {
  query: string
  selection: "any" | "selected" | "unselected"
  sort: PermissionCatalogSort
}

export const PERMISSION_CATALOG_SORT_OPTIONS: {
  value: PermissionCatalogSort
  label: string
}[] = [
  { value: "name_asc", label: "Module A–Z" },
  { value: "name_desc", label: "Module Z–A" },
  { value: "selected_first", label: "Selected first" },
]

export type PermissionGroupMemberSort =
  | "user_asc"
  | "user_desc"
  | "role_asc"
  | "assigned_first"

export type PermissionGroupMemberFilterState = {
  query: string
  roles: OrgRole[]
  assignment: "any" | "assigned" | "unassigned"
  sort: PermissionGroupMemberSort
}

export const PERMISSION_GROUP_MEMBER_SORT_OPTIONS: {
  value: PermissionGroupMemberSort
  label: string
}[] = [
  { value: "user_asc", label: "Name A–Z" },
  { value: "user_desc", label: "Name Z–A" },
  { value: "role_asc", label: "Role" },
  { value: "assigned_first", label: "Assigned first" },
]
