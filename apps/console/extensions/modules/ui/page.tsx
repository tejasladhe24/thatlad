import { useEffect, useState } from "react"

import { V1_MODULE_IDS } from "@thatlad/config"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Field, FieldGroup, FieldLabel } from "@workspace/ui/components/field"

import {
  usePlatformClient,
  type OrganizationDto,
  type ProjectDto,
} from "@thatlad/framework/client"

export default function ModulesPage() {
  const platform = usePlatformClient()
  const [organizations, setOrganizations] = useState<OrganizationDto[]>([])
  const [organizationId, setOrganizationId] = useState("")
  const [projects, setProjects] = useState<ProjectDto[]>([])
  const [projectId, setProjectId] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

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
          setError(err instanceof Error ? err.message : "Failed to load")
        }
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
      try {
        const result = await platform.listProjects(organizationId)
        if (cancelled) return
        setProjects(result.items)
        setProjectId((current) => {
          if (result.items.some((project) => project.id === current)) {
            return current
          }
          return result.items[0]?.id ?? ""
        })
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [organizationId, platform])

  useEffect(() => {
    const project = projects.find((item) => item.id === projectId)
    if (project) setSelected(project.modules)
  }, [projectId, projects])

  function toggleModule(moduleId: string) {
    setSelected((current) =>
      current.includes(moduleId)
        ? current.filter((id) => id !== moduleId)
        : [...current, moduleId]
    )
  }

  async function onSave() {
    if (!projectId) return
    setBusy(true)
    setError(null)
    try {
      const updated = await platform.setProjectModules(projectId, selected)
      setProjects((current) =>
        current.map((project) =>
          project.id === updated.id ? updated : project
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Modules</h1>
        <p className="text-sm text-muted-foreground">
          Toggle v1 platform modules for a Project (auth, database,
          deployments).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project modules</CardTitle>
          <CardDescription>
            Open Module help from the top bar for a short glossary.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="mod-org">Organization</FieldLabel>
              <select
                id="mod-org"
                value={organizationId}
                onChange={(event) => setOrganizationId(event.target.value)}
                className="h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
              >
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="mod-project">Project</FieldLabel>
              <select
                id="mod-project"
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
                className="h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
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
            </Field>

            <div className="flex flex-col gap-2">
              {V1_MODULE_IDS.map((moduleId) => (
                <label
                  key={moduleId}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={selected.includes(moduleId)}
                    onCheckedChange={() => toggleModule(moduleId)}
                  />
                  {moduleId}
                </label>
              ))}
            </div>

            <Button
              disabled={busy || !projectId}
              onClick={() => void onSave()}
            >
              Save modules
            </Button>
          </FieldGroup>
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
