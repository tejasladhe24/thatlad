import {
  ArrowsClockwiseIcon,
  PlusIcon,
  ArrowsLeftRightIcon,
} from "@phosphor-icons/react"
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
  type Project,
} from "@thatlad/framework/client"
import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

import { useConsoleHost } from "@/host"

import {
  getLastStubGitStatus,
  getProjectGitLink,
  refreshStubGitStatus,
} from "../stub-git-hosting"
import type { GitBranchStatusReport, ProjectGitLink } from "../types"

import { CreateEnvironmentDialog } from "./create-environment-dialog"
import { EditEnvironmentDialog } from "./edit-environment-dialog"
import { EnvironmentsTable } from "./environments-table"
import { GitStatusPanel } from "./git-status-panel"
import { SyncEnvironmentsDialog } from "./sync-environments-dialog"

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 sm:max-w-xs"

export default function EnvironmentsPage(): ReactElement {
  const platform = usePlatformClient()
  const environmentsClient = useEnvironmentsClient()
  const { organizationId } = useConsoleHost()

  const [projects, setProjects] = useState<Project[]>([])
  const [projectId, setProjectId] = useState("")
  const [items, setItems] = useState<ProjectEnvironment[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [branchFromItem, setBranchFromItem] =
    useState<ProjectEnvironment | null>(null)
  const [syncOpen, setSyncOpen] = useState(false)
  const [editItem, setEditItem] = useState<ProjectEnvironment | null>(null)
  const [gitLink, setGitLink] = useState<ProjectGitLink | null>(null)
  const [gitStatus, setGitStatus] = useState<GitBranchStatusReport | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === projectId) ?? null,
    [projects, projectId]
  )

  const refreshEnvironments = useCallback(
    async (nextProjectId: string) => {
      if (!nextProjectId) {
        setItems([])
        setGitLink(null)
        setGitStatus(null)
        return
      }
      const result = await environmentsClient.listByProject(nextProjectId)
      setItems([...result.items].sort((a, b) => a.name.localeCompare(b.name)))
      setGitLink(getProjectGitLink(nextProjectId))
      setGitStatus(getLastStubGitStatus(nextProjectId))
    },
    [environmentsClient]
  )

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const projectResult = await platform.listProjects(organizationId)
      setProjects(projectResult.items)
      const nextProjectId = projectResult.items.some(
        (project) => project.id === projectId
      )
        ? projectId
        : (projectResult.items[0]?.id ?? "")
      setProjectId(nextProjectId)
      await refreshEnvironments(nextProjectId)
    } catch (err) {
      setProjects([])
      setItems([])
      setError(err instanceof Error ? err.message : "Failed to load")
    } finally {
      setLoading(false)
    }
  }, [organizationId, platform, projectId, refreshEnvironments])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (cancelled) return
      await refresh()
    })()
    return () => {
      cancelled = true
    }
    // Intentionally load when org changes; projectId sync happens inside refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationId])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await refreshEnvironments(projectId)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load environments"
          )
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [projectId, refreshEnvironments])

  async function seedDefaults() {
    if (!projectId) return
    setError(null)
    try {
      await environmentsClient.seedDefaults({
        organizationId,
        projectId,
      })
      await refreshEnvironments(projectId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add defaults")
    }
  }

  async function deleteEnvironment(item: ProjectEnvironment) {
    setError(null)
    try {
      await environmentsClient.deleteEnvironment(item.id)
      await refreshEnvironments(projectId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed")
    }
  }

  function checkGitStatus() {
    if (!projectId) return
    setError(null)
    setRefreshing(true)
    try {
      const report = refreshStubGitStatus({
        projectId,
        environments: items,
      })
      setGitStatus(report)
      setGitLink(getProjectGitLink(projectId))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check status")
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Environments
          </h1>
          <p className="text-sm text-muted-foreground">
            Map each environment to a git branch for Deployments and Vault.
            {gitLink?.repoFullName
              ? ` Linked to ${gitLink.repoFullName}.`
              : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-label="Refresh git status"
                  disabled={!projectId || refreshing}
                  onClick={checkGitStatus}
                />
              }
            >
              <ArrowsClockwiseIcon
                className={refreshing ? "animate-spin" : undefined}
                aria-hidden
              />
            </TooltipTrigger>
            <TooltipContent>Check git provider status</TooltipContent>
          </Tooltip>
          {items.length === 0 && projectId ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void seedDefaults()}
            >
              Add defaults
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setSyncOpen(true)}
            disabled={!projectId}
          >
            <ArrowsLeftRightIcon data-icon="inline-start" />
            Sync
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setBranchFromItem(null)
              setCreateOpen(true)
            }}
            disabled={!projectId}
          >
            <PlusIcon data-icon="inline-start" />
            Add environment
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="environments-project" className="text-xs font-medium">
          Project
        </label>
        <select
          id="environments-project"
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          className={selectClassName}
          disabled={projects.length === 0}
        >
          {projects.length === 0 ? (
            <option value="">Create a project first</option>
          ) : (
            projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))
          )}
        </select>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {gitStatus ? <GitStatusPanel report={gitStatus} /> : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : projects.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Create a Project to define environments and branch mappings.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : items.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No environments yet</EmptyTitle>
            <EmptyDescription>
              Add the default branch mappings, or create environments for this
              Project.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void seedDefaults()}
              >
                Add defaults
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setBranchFromItem(null)
                  setCreateOpen(true)
                }}
              >
                <PlusIcon data-icon="inline-start" />
                Add environment
              </Button>
            </div>
          </EmptyContent>
        </Empty>
      ) : (
        <EnvironmentsTable
          items={items}
          onEdit={setEditItem}
          onBranchFrom={(item) => {
            setBranchFromItem(item)
            setCreateOpen(true)
          }}
          onDelete={(item) => void deleteEnvironment(item)}
        />
      )}

      <CreateEnvironmentDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) setBranchFromItem(null)
        }}
        organizationId={organizationId}
        projectId={projectId}
        baseEnvironment={branchFromItem}
        onCreated={async () => {
          setError(null)
          setBranchFromItem(null)
          await refreshEnvironments(projectId)
        }}
        onError={(message) => setError(message)}
      />

      <SyncEnvironmentsDialog
        open={syncOpen}
        onOpenChange={setSyncOpen}
        projectId={projectId}
        projectName={selectedProject?.name ?? ""}
        environments={items}
        onSynced={(link) => {
          setError(null)
          setGitLink(link)
          setGitStatus(
            refreshStubGitStatus({
              projectId,
              environments: items,
            })
          )
        }}
        onError={(message) => setError(message)}
      />

      <EditEnvironmentDialog
        environment={editItem}
        open={editItem !== null}
        onOpenChange={(open) => {
          if (!open) setEditItem(null)
        }}
        onUpdated={async () => {
          setError(null)
          setEditItem(null)
          await refreshEnvironments(projectId)
        }}
        onError={(message) => setError(message)}
      />
    </div>
  )
}
