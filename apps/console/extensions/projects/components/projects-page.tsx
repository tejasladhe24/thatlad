import {
  ListIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
} from "react"

import {
  usePlatformClient,
  type Organization,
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
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

import { CreateProjectDialog } from "./create-project-dialog"
import { ProjectCard } from "./project-card"

const selectClassName =
  "h-8 min-w-[10rem] rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

type ViewMode = "grid" | "list"

function isViewMode(value: string | undefined): value is ViewMode {
  return value === "grid" || value === "list"
}

export default function ProjectsPage(): ReactElement {
  const platform = usePlatformClient()
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [organizationId, setOrganizationId] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loadingOrgs, setLoadingOrgs] = useState(true)
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [query, setQuery] = useState("")
  const [view, setView] = useState<ViewMode>("grid")
  const [createOpen, setCreateOpen] = useState(false)

  const refreshProjects = useCallback(
    async (orgId: string) => {
      if (!orgId) {
        setProjects([])
        return
      }
      setLoadingProjects(true)
      try {
        const result = await platform.listProjects(orgId)
        setProjects(result.items)
      } finally {
        setLoadingProjects(false)
      }
    },
    [platform]
  )

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setLoadingOrgs(true)
      try {
        const result = await platform.listOrganizations()
        if (cancelled) return
        setOrganizations(result.items)
        setOrganizationId((current) => current || result.items[0]?.id || "")
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load orgs")
        }
      } finally {
        if (!cancelled) setLoadingOrgs(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [platform])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (!organizationId) {
        setProjects([])
        return
      }
      setError(null)
      setLoadingProjects(true)
      try {
        const result = await platform.listProjects(organizationId)
        if (!cancelled) setProjects(result.items)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load projects"
          )
        }
      } finally {
        if (!cancelled) setLoadingProjects(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [organizationId, platform])

  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return projects
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(needle) ||
        project.slug.toLowerCase().includes(needle)
    )
  }, [projects, query])

  const showSkeleton =
    loadingOrgs || (Boolean(organizationId) && loadingProjects)
  const canCreate = Boolean(organizationId) && organizations.length > 0

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Org-scoped apps. Search, open, or create a Project.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={!canCreate}
          onClick={() => setCreateOpen(true)}
        >
          <PlusIcon data-icon="inline-start" />
          Create project
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <select
          id="projects-org"
          aria-label="Organization"
          value={organizationId}
          disabled={loadingOrgs || organizations.length === 0}
          onChange={(event) => setOrganizationId(event.target.value)}
          className={selectClassName}
        >
          {organizations.length === 0 ? (
            <option value="">Create an organization first</option>
          ) : (
            organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))
          )}
        </select>

        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects…"
            className="pl-8"
            aria-label="Search projects"
          />
        </div>

        <ToggleGroup
          value={[view]}
          onValueChange={(next) => {
            const selected = next[0]
            if (isViewMode(selected)) setView(selected)
          }}
          variant="outline"
          size="sm"
          aria-label="Project layout"
          className="ml-auto"
        >
          <ToggleGroupItem value="grid" aria-label="Grid view">
            <SquaresFourIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List view">
            <ListIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {showSkeleton ? (
        <ul
          className={
            view === "grid"
              ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
              : "flex flex-col gap-2"
          }
        >
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index}>
              <Skeleton className="h-28 w-full" />
            </li>
          ))}
        </ul>
      ) : organizations.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No organization yet</EmptyTitle>
            <EmptyDescription>
              Create an Organization first, then add Projects under it.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : projects.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Create a project to attach modules and prepare deploys.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              size="sm"
              onClick={() => setCreateOpen(true)}
              disabled={!canCreate}
            >
              <PlusIcon data-icon="inline-start" />
              Create project
            </Button>
          </EmptyContent>
        </Empty>
      ) : filteredProjects.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No matches</EmptyTitle>
            <EmptyDescription>
              No projects match “{query.trim()}”.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul
          className={
            view === "grid"
              ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
              : "flex flex-col gap-2"
          }
        >
          {filteredProjects.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} layout={view} />
            </li>
          ))}
        </ul>
      )}

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        organizationId={organizationId}
        onCreated={async () => {
          setError(null)
          await refreshProjects(organizationId)
        }}
        onError={(message) => setError(message)}
      />
    </div>
  )
}
