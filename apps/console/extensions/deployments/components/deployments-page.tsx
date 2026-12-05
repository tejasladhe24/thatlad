import { useEffect, useMemo, useState, type ReactElement } from "react"

import { usePlatformClient, type Project } from "@thatlad/framework/client"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

import { useConsoleHost } from "@/host"

import { listStubDeployments } from "../stub-deployments"
import { listStubGitAuthors } from "../stub-git"
import type { DeploymentsFilterState } from "../types"
import {
  filterDeployments,
  isDeploymentsFilterActive,
  rangeForCreatedPreset,
} from "../utils/filter-deployments"

import { DeploymentsFilters } from "./deployments-filters"
import { DeploymentsTable } from "./deployments-table"

function createDefaultFilters(): DeploymentsFilterState {
  return {
    statuses: [],
    createdPreset: "last_hour",
    customRange: rangeForCreatedPreset("last_hour"),
    authors: [],
    branchQuery: "",
  }
}

function earliestProjectCreatedAt(projects: Project[]): Date {
  let earliest: Date | null = null
  for (const project of projects) {
    const created = new Date(project.createdAt)
    if (Number.isNaN(created.getTime())) continue
    if (!earliest || created < earliest) earliest = created
  }
  return earliest ?? new Date()
}

export default function DeploymentsPage(): ReactElement {
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()
  const [filters, setFilters] =
    useState<DeploymentsFilterState>(createDefaultFilters)
  const [projects, setProjects] = useState<Project[]>([])

  const deployments = useMemo(
    () => listStubDeployments(organizationId),
    [organizationId]
  )

  const authors = useMemo(
    () => listStubGitAuthors(organizationId),
    [organizationId]
  )

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const result = await platform.listProjects(organizationId)
        if (!cancelled) setProjects(result.items)
      } catch {
        if (!cancelled) setProjects([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [organizationId, platform])

  const projectCreatedAtMin = useMemo(
    () => earliestProjectCreatedAt(projects),
    [projects]
  )

  const filtered = useMemo(
    () => filterDeployments(deployments, filters),
    [deployments, filters]
  )

  const filtersActive = isDeploymentsFilterActive(filters)

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Deployments</h1>
        <p className="text-sm text-muted-foreground">
          Deploy history for Projects in this Organization. Coming soon.
        </p>
      </div>

      <DeploymentsFilters
        filters={filters}
        onFiltersChange={setFilters}
        authors={authors}
        projectCreatedAtMin={projectCreatedAtMin}
      />

      {deployments.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No deployments yet</EmptyTitle>
            <EmptyDescription>
              Deployments will show up here once builds are available.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : filtered.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No matches</EmptyTitle>
            <EmptyDescription>
              {filtersActive
                ? "No deployments match the current filters."
                : "No deployments to show."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <DeploymentsTable items={filtered} />
      )}
    </div>
  )
}
