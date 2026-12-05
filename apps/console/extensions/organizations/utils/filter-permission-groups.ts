import type { PermissionGroup } from "@thatlad/framework/client"

import type { PermissionGroupFilterState, PermissionGroupSort } from "../types"

export function createDefaultPermissionGroupFilters(): PermissionGroupFilterState {
  return {
    query: "",
    hasMembers: "any",
    sort: "name_asc",
  }
}

export function isPermissionGroupFilterActive(
  filters: PermissionGroupFilterState
): boolean {
  return filters.query.trim().length > 0 || filters.hasMembers !== "any"
}

export function isPermissionGroupSort(
  value: string
): value is PermissionGroupSort {
  return (
    value === "name_asc" ||
    value === "name_desc" ||
    value === "updated_desc" ||
    value === "members_desc"
  )
}

export function filterAndSortPermissionGroups(
  items: PermissionGroup[],
  filters: PermissionGroupFilterState
): PermissionGroup[] {
  const query = filters.query.trim().toLowerCase()
  let next = items.filter((group) => {
    if (filters.hasMembers === "yes" && group.memberIds.length === 0) {
      return false
    }
    if (filters.hasMembers === "no" && group.memberIds.length > 0) {
      return false
    }
    if (!query) return true
    return (
      group.name.toLowerCase().includes(query) ||
      (group.description ?? "").toLowerCase().includes(query)
    )
  })

  next = [...next].sort((a, b) => {
    switch (filters.sort) {
      case "name_desc":
        return b.name.localeCompare(a.name)
      case "updated_desc":
        return b.updatedAt.localeCompare(a.updatedAt)
      case "members_desc":
        return (
          b.memberIds.length - a.memberIds.length ||
          a.name.localeCompare(b.name)
        )
      case "name_asc":
      default:
        return a.name.localeCompare(b.name)
    }
  })

  return next
}
