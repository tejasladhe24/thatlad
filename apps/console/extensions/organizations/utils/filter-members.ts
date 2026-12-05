import type { OrganizationMember } from "@thatlad/framework/client"

import type { MemberFilterState, MemberSort } from "../types"
import { memberDisplayName, memberSortKey } from "./member-display"

export function createDefaultMemberFilters(): MemberFilterState {
  return {
    query: "",
    roles: [],
    sort: "user_asc",
  }
}

export function isMemberFilterActive(filters: MemberFilterState): boolean {
  return filters.query.trim().length > 0 || filters.roles.length > 0
}

export function isMemberSort(value: string): value is MemberSort {
  return (
    value === "user_asc" ||
    value === "user_desc" ||
    value === "role_asc" ||
    value === "joined_desc"
  )
}

export function filterAndSortMembers(
  items: OrganizationMember[],
  filters: MemberFilterState
): OrganizationMember[] {
  const query = filters.query.trim().toLowerCase()
  let next = items.filter((member) => {
    if (filters.roles.length > 0 && !filters.roles.includes(member.role)) {
      return false
    }
    if (!query) return true
    return (
      memberDisplayName(member).toLowerCase().includes(query) ||
      (member.email ?? "").toLowerCase().includes(query) ||
      member.consoleUserId.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query)
    )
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
      case "joined_desc":
        return b.createdAt.localeCompare(a.createdAt)
      case "user_asc":
      default:
        return memberSortKey(a).localeCompare(memberSortKey(b))
    }
  })

  return next
}
