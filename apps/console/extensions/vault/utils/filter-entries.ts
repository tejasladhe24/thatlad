import type { Project } from "@thatlad/framework/client"
import type { ProjectVault } from "@thatlad/vault"

import type {
  VaultEntry,
  VaultEnvironment,
  VaultFilterState,
  VaultProjectGroup,
  VaultSort,
} from "../types"

export function createDefaultVaultFilters(): VaultFilterState {
  return {
    environments: [],
    projectIds: [],
  }
}

export function isVaultFilterActive(filters: VaultFilterState): boolean {
  return filters.environments.length > 0 || filters.projectIds.length > 0
}

export function buildProjectGroups(
  entries: VaultEntry[],
  projects: Project[],
  vaultsByProjectId: Map<string, ProjectVault>,
  filters: VaultFilterState
): VaultProjectGroup[] {
  const filtered = entries.filter((entry) => {
    if (filters.environments.length > 0) {
      const match = entry.environments.some((env) =>
        filters.environments.includes(env)
      )
      if (!match) return false
    }
    if (
      filters.projectIds.length > 0 &&
      !filters.projectIds.includes(entry.projectId)
    ) {
      return false
    }
    return true
  })

  const entriesByProject = new Map<string, VaultEntry[]>()
  for (const entry of filtered) {
    const list = entriesByProject.get(entry.projectId) ?? []
    list.push(entry)
    entriesByProject.set(entry.projectId, list)
  }

  const scopedProjects =
    filters.projectIds.length > 0
      ? projects.filter((project) => filters.projectIds.includes(project.id))
      : projects

  return [...scopedProjects]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((project) => ({
      projectId: project.id,
      projectName: project.name,
      vault: vaultsByProjectId.get(project.id) ?? null,
      entries: entriesByProject.get(project.id) ?? [],
    }))
}

export function filterAndSortEntries(
  entries: VaultEntry[],
  nameQuery: string,
  sort: VaultSort
): VaultEntry[] {
  const query = nameQuery.trim().toLowerCase()
  const filtered = query
    ? entries.filter((entry) => entry.name.toLowerCase().includes(query))
    : entries

  return [...filtered].sort((a, b) => {
    if (sort === "name_asc") {
      return a.name.localeCompare(b.name)
    }
    const aTime = new Date(a.updatedAt).getTime()
    const bTime = new Date(b.updatedAt).getTime()
    return sort === "updated_asc" ? aTime - bTime : bTime - aTime
  })
}

export const ALL_ENVIRONMENTS: VaultEnvironment[] = [
  "production",
  "preview",
  "development",
]

export const SORT_OPTIONS: { value: VaultSort; label: string }[] = [
  { value: "updated_desc", label: "Updated (newest)" },
  { value: "updated_asc", label: "Updated (oldest)" },
  { value: "name_asc", label: "Name (A–Z)" },
]
