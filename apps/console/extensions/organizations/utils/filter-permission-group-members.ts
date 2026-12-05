import type { OrganizationMember } from "@thatlad/framework/client"

import type {
  PermissionGroupMemberFilterState,
  PermissionGroupMemberSort,
} from "../types"
import { memberSortKey } from "./member-display"

export function createDefaultPermissionGroupMemberFilters(): PermissionGroupMemberFilterState {
  return {
    query: "",
    roles: [],
    assignment: "any",
    sort: "user_asc",
  }
}

export function isPermissionGroupMemberFilterActive(
  filters: PermissionGroupMemberFilterState
): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.roles.length > 0 ||
    filters.assignment !== "any"
  )
}

export function isPermissionGroupMemberSort(
  value: string
): value is PermissionGroupMemberSort {
  return (
    value === "user_asc" ||
    value === "user_desc" ||
    value === "role_asc" ||
    value === "assigned_first"
  )
}

function matchesNameOrEmail(
  member: OrganizationMember,
  query: string
): boolean {
  const needle = query.toLowerCase()
  const name = member.name?.trim().toLowerCase() ?? ""
  const email = member.email?.trim().toLowerCase() ?? ""
  return name.includes(needle) || email.includes(needle)
}

export function filterAndSortPermissionGroupMembers(
  items: OrganizationMember[],
  filters: PermissionGroupMemberFilterState,
  assignedIds: ReadonlySet<string>
): OrganizationMember[] {
  const query = filters.query.trim()

  let next = items.filter((member) => {
    if (filters.roles.length > 0 && !filters.roles.includes(member.role)) {
      return false
    }
    const assigned = assignedIds.has(member.consoleUserId)
    if (filters.assignment === "assigned" && !assigned) return false
    if (filters.assignment === "unassigned" && assigned) return false
    if (!query) return true
    return matchesNameOrEmail(member, query)
  })

  next = [...next].sort((a, b) => {
    switch (filters.sort) {
      case "user_desc":
        return memberSortKey(b).localeCompare(memberSortKey(a))
      case "role_asc":
        return (
          a.role.localeCompare(b.role) ||
          memberSortKey(a).localeCompare(memberSortKey(b))
        )
      case "assigned_first": {
        const aAssigned = assignedIds.has(a.consoleUserId) ? 1 : 0
        const bAssigned = assignedIds.has(b.consoleUserId) ? 1 : 0
        return (
          bAssigned - aAssigned ||
          memberSortKey(a).localeCompare(memberSortKey(b))
        )
      }
      case "user_asc":
      default:
        return memberSortKey(a).localeCompare(memberSortKey(b))
    }
  })

  return next
}
