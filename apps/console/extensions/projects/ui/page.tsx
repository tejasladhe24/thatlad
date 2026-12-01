import { useCallback, useEffect, useState } from "react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Field, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import {
  usePlatformClient,
  type OrganizationDto,
  type ProjectDto,
} from "@thatlad/framework/client"

export default function ProjectsPage() {
  const platform = usePlatformClient()
  const [organizations, setOrganizations] = useState<OrganizationDto[]>([])
  const [organizationId, setOrganizationId] = useState("")
  const [projects, setProjects] = useState<ProjectDto[]>([])
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refreshProjects = useCallback(
    async (orgId: string) => {
      if (!orgId) {
        setProjects([])
        return
      }
      const result = await platform.listProjects(orgId)
      setProjects(result.items)
    },
    [platform]
  )

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const result = await platform.listOrganizations()
        if (cancelled) return
        setOrganizations(result.items)
        setOrganizationId((current) => current || result.items[0]?.id || "")
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load orgs")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [platform])

  useEffect(() => {
    void refreshProjects(organizationId).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load projects")
    })
  }, [organizationId, refreshProjects])

  async function onCreate() {
    if (!organizationId || !name.trim()) return
    setBusy(true)
    setError(null)
    try {
      await platform.createProject({
        organizationId,
        name: name.trim(),
        modules: ["auth"],
      })
      setName("")
      await refreshProjects(organizationId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="text-sm text-muted-foreground">
          Apps owned by an Organization. Each project can enable platform
          modules.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create project</CardTitle>
          <CardDescription>
            New projects start with the auth module enabled.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="org">Organization</FieldLabel>
              <select
                id="org"
                value={organizationId}
                onChange={(event) => setOrganizationId(event.target.value)}
                className="h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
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
            </Field>
            <Field>
              <FieldLabel htmlFor="project-name">Project name</FieldLabel>
              <Input
                id="project-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="model-router"
              />
            </Field>
            <Button
              disabled={busy || !organizationId}
              onClick={() => void onCreate()}
            >
              Create project
            </Button>
          </FieldGroup>
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {projects.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Create a project under an Organization to attach modules.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Card size="sm">
                <CardContent className="flex flex-col gap-2 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{project.name}</span>
                    <Badge variant="outline" className="font-mono">
                      {project.id}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {project.modules.length === 0 ? (
                      <span className="text-xs text-muted-foreground">
                        No modules
                      </span>
                    ) : (
                      project.modules.map((moduleId) => (
                        <Badge key={moduleId} variant="secondary">
                          {moduleId}
                        </Badge>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
