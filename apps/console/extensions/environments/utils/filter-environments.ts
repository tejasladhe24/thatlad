import type { ProjectEnvironment } from "@thatlad/environments"

import type { EnvironmentFilterState, EnvironmentSort } from "../types"

export function createDefaultEnvironmentFilters(): EnvironmentFilterState {
  return {
    query: "",
    branches: [],
    sort: "name_asc",
  }
}

export function isEnvironmentFilterActive(
  filters: EnvironmentFilterState
): boolean {
  return filters.query.trim().length > 0 || filters.branches.length > 0
}

export function uniqueBranches(items: ProjectEnvironment[]): string[] {
  return [...new Set(items.map((item) => item.branch))].sort((a, b) =>
    a.localeCompare(b)
  )
}

export function filterAndSortEnvironments(
  items: ProjectEnvironment[],
  filters: EnvironmentFilterState
): ProjectEnvironment[] {
  const query = filters.query.trim().toLowerCase()
  const filtered = items.filter((item) => {
    if (
      filters.branches.length > 0 &&
      !filters.branches.includes(item.branch)
    ) {
      return false
    }
    if (!query) return true
    return (
      item.name.toLowerCase().includes(query) ||
      item.slug.toLowerCase().includes(query) ||
      item.branch.toLowerCase().includes(query)
    )
  })

  return [...filtered].sort((a, b) => compareEnvironments(a, b, filters.sort))
}

function compareEnvironments(
  a: ProjectEnvironment,
  b: ProjectEnvironment,
  sort: EnvironmentSort
): number {
  if (sort === "name_asc") return a.name.localeCompare(b.name)
  if (sort === "name_desc") return b.name.localeCompare(a.name)
  if (sort === "branch_asc") return a.branch.localeCompare(b.branch)
  const aTime = new Date(a.updatedAt).getTime()
  const bTime = new Date(b.updatedAt).getTime()
  return bTime - aTime
}

export const ENVIRONMENT_SORT_OPTIONS: {
  value: EnvironmentSort
  label: string
}[] = [
  { value: "name_asc", label: "Name (A–Z)" },
  { value: "name_desc", label: "Name (Z–A)" },
  { value: "branch_asc", label: "Branch (A–Z)" },
  { value: "updated_desc", label: "Updated (newest)" },
]
