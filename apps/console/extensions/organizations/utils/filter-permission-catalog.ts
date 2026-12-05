import { search } from "fast-fuzzy"

import type { PermissionCatalogFilterState, PermissionCatalogSort } from "../types"

export type PermissionCatalogItem = {
  resource: string
  description: string
  permissions: string[]
}

export function createDefaultPermissionCatalogFilters(): PermissionCatalogFilterState {
  return {
    query: "",
    selection: "any",
    sort: "name_asc",
  }
}

export function isPermissionCatalogFilterActive(
  filters: PermissionCatalogFilterState
): boolean {
  return filters.query.trim().length > 0 || filters.selection !== "any"
}

export function isPermissionCatalogSort(
  value: string
): value is PermissionCatalogSort {
  return (
    value === "name_asc" ||
    value === "name_desc" ||
    value === "selected_first"
  )
}

function resourceSelectedCount(
  item: PermissionCatalogItem,
  selectedPermissions: ReadonlySet<string>
): number {
  return item.permissions.filter((permission) =>
    selectedPermissions.has(permission)
  ).length
}

function compareBySort(
  a: PermissionCatalogItem,
  b: PermissionCatalogItem,
  sort: PermissionCatalogSort,
  selected: ReadonlySet<string>
): number {
  switch (sort) {
    case "name_desc":
      return b.resource.localeCompare(a.resource)
    case "selected_first": {
      const aSelected = resourceSelectedCount(a, selected)
      const bSelected = resourceSelectedCount(b, selected)
      return bSelected - aSelected || a.resource.localeCompare(b.resource)
    }
    case "name_asc":
    default:
      return a.resource.localeCompare(b.resource)
  }
}

export function filterAndSortPermissionCatalog(
  items: PermissionCatalogItem[],
  filters: PermissionCatalogFilterState,
  selectedPermissions: readonly string[]
): PermissionCatalogItem[] {
  const selected = new Set(selectedPermissions)
  const query = filters.query.trim()

  let next = items.filter((item) => {
    const selectedCount = resourceSelectedCount(item, selected)
    if (filters.selection === "selected" && selectedCount === 0) return false
    if (
      filters.selection === "unselected" &&
      selectedCount === item.permissions.length
    ) {
      return false
    }
    return true
  })

  if (query) {
    const matches = search(query, next, {
      keySelector: (item) => [item.resource, item.description],
      returnMatchData: true,
    })
    const scores = new Map(
      matches.map((match) => [match.item, match.score] as const)
    )
    next = matches.map((match) => match.item)
    next = [...next].sort((a, b) => {
      const scoreDiff = (scores.get(b) ?? 0) - (scores.get(a) ?? 0)
      if (scoreDiff !== 0) return scoreDiff
      return compareBySort(a, b, filters.sort, selected)
    })
    return next
  }

  return [...next].sort((a, b) => compareBySort(a, b, filters.sort, selected))
}
