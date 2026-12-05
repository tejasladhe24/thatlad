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
