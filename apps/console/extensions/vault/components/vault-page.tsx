import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
} from "react"

import type { ProjectEnvironment } from "@thatlad/environments"
import {
  useEnvironmentsClient,
  usePlatformClient,
  useVaultClient,
  type Project,
} from "@thatlad/framework/client"
import type { ProjectVault, VaultEntry } from "@thatlad/vault"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

import { useConsoleHost } from "@/host"
import { useCan } from "@/permissions/can"

import type { VaultFilterState } from "../types"
import {
  buildProjectGroups,
  createDefaultVaultFilters,
  isVaultFilterActive,
} from "../utils/filter-entries"

import { CreateProjectVaultDialog } from "./create-project-vault-dialog"
import { CreateVaultEntryDialog } from "./create-vault-entry-dialog"
import { EditVaultEntryDialog } from "./edit-vault-entry-dialog"
import { MigrateProjectVaultDialog } from "./migrate-project-vault-dialog"
import { VaultEntryList } from "./vault-entry-list"
import { VaultFilters } from "./vault-filters"

export default function VaultPage(): ReactElement {
  const platform = usePlatformClient()
  const vault = useVaultClient()
  const environmentsClient = useEnvironmentsClient()
  const { organizationId } = useConsoleHost()
  const canWrite = useCan("vault.write")

  const [filters, setFilters] = useState<VaultFilterState>(
    createDefaultVaultFilters
  )
  const [projects, setProjects] = useState<Project[]>([])
  const [entries, setEntries] = useState<VaultEntry[]>([])
  const [projectVaults, setProjectVaults] = useState<ProjectVault[]>([])
  const [environments, setEnvironments] = useState<ProjectEnvironment[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [createVaultProjectId, setCreateVaultProjectId] = useState<
    string | null
  >(null)
  const [migrateVaultProjectId, setMigrateVaultProjectId] = useState<
    string | null
  >(null)
  const [createEntryProjectId, setCreateEntryProjectId] = useState<
    string | null
  >(null)
  const [editEntry, setEditEntry] = useState<VaultEntry | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const projectResult = await platform.listProjects(organizationId)
      setProjects(projectResult.items)
      const knownIds = new Set(projectResult.items.map((project) => project.id))
      setFilters((current) => ({
        ...current,
        projectIds: current.projectIds.filter((id) => knownIds.has(id)),
      }))
    } catch (err) {
      setProjects([])
      setError(err instanceof Error ? err.message : "Failed to load projects")
    }

    try {
      const [entryResult, vaultResult, environmentResult] = await Promise.all([
        vault.listEntries({ organizationId }),
        vault.listProjectVaults({ organizationId }),
        environmentsClient.listByOrganization(organizationId),
      ])
      setEntries(entryResult.items)
      setProjectVaults(vaultResult.items)
      setEnvironments(environmentResult.items)
      const knownEnvIds = new Set(
        environmentResult.items.map((item) => item.id)
      )
      setFilters((current) => ({
        ...current,
        environments: current.environments.filter((id) => knownEnvIds.has(id)),
      }))
    } catch (err) {
      setEntries([])
      setProjectVaults([])
      setEnvironments([])
      setError(err instanceof Error ? err.message : "Failed to load vault")
    } finally {
      setLoading(false)
    }
  }, [organizationId, platform, vault, environmentsClient])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (cancelled) return
      await refresh()
    })()
    return () => {
      cancelled = true
    }
  }, [refresh])

  const vaultsByProjectId = useMemo(() => {
    const map = new Map<string, ProjectVault>()
    for (const item of projectVaults) {
      map.set(item.projectId, item)
    }
    return map
  }, [projectVaults])

  const environmentsById = useMemo(() => {
    const map = new Map<string, ProjectEnvironment>()
    for (const item of environments) {
      map.set(item.id, item)
    }
    return map
  }, [environments])

  const groups = useMemo(
    () => buildProjectGroups(entries, projects, vaultsByProjectId, filters),
    [entries, projects, vaultsByProjectId, filters]
  )

  const filtersActive = isVaultFilterActive(filters)

  const createVaultProject =
    projects.find((project) => project.id === createVaultProjectId) ?? null
  const migrateVaultProject =
    projects.find((project) => project.id === migrateVaultProjectId) ?? null
  const migrateVault =
    migrateVaultProjectId !== null
      ? (vaultsByProjectId.get(migrateVaultProjectId) ?? null)
      : null

  const createEntryProjects = useMemo(() => {
    if (!createEntryProjectId) return projects
    const match = projects.find(
      (project) => project.id === createEntryProjectId
    )
    return match ? [match] : projects
  }, [createEntryProjectId, projects])

  const visibleGroups = useMemo(() => {
    if (!filtersActive) return groups
    return groups.filter(
      (group) => group.entries.length > 0 || group.vault !== null
    )
  }, [filtersActive, groups])

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Vault</h1>
        <p className="text-sm text-muted-foreground">
          Store your secrets in Vault.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <VaultFilters
          filters={filters}
          projects={projects}
          environments={environments}
          onFiltersChange={setFilters}
        />

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : projects.length === 0 ? (
          <Empty className="border border-dashed border-border">
            <EmptyHeader>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>
                Create a Project first, then create its vault and add secrets.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : visibleGroups.length === 0 ? (
          <Empty className="border border-dashed border-border">
            <EmptyHeader>
              <EmptyTitle>No matches</EmptyTitle>
              <EmptyDescription>
                No vault entries match the current filters.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <VaultEntryList
            groups={visibleGroups}
            environmentsById={environmentsById}
            canWrite={canWrite}
            onCreateVault={setCreateVaultProjectId}
            onMigrateVault={setMigrateVaultProjectId}
            onAddEntry={setCreateEntryProjectId}
            onEdit={(entry) => setEditEntry(entry)}
          />
        )}
      </div>

      <CreateProjectVaultDialog
        open={createVaultProjectId !== null}
        onOpenChange={(open) => {
          if (!open) setCreateVaultProjectId(null)
        }}
        organizationId={organizationId}
        project={createVaultProject}
        onCreated={refresh}
        onError={setError}
      />

      <MigrateProjectVaultDialog
        open={migrateVaultProjectId !== null}
        onOpenChange={(open) => {
          if (!open) setMigrateVaultProjectId(null)
        }}
        project={migrateVaultProject}
        vault={migrateVault}
        onMigrated={refresh}
        onError={setError}
      />

      <CreateVaultEntryDialog
        open={createEntryProjectId !== null}
        onOpenChange={(open) => {
          if (!open) setCreateEntryProjectId(null)
        }}
        organizationId={organizationId}
        projects={createEntryProjects}
        onCreated={refresh}
        onError={setError}
      />

      <EditVaultEntryDialog
        entry={editEntry}
        open={editEntry !== null}
        onOpenChange={(open) => {
          if (!open) setEditEntry(null)
        }}
        onUpdated={refresh}
        onError={setError}
      />
    </div>
  )
}
