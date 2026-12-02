import { useForm } from "@tanstack/react-form"
import { useCallback, useEffect, useState, type ReactElement } from "react"
import { z } from "zod"

import type { DatabaseConnectionRef } from "@thatlad/database"
import {
  useDatabaseClient,
  usePlatformClient,
  type OrganizationDto,
  type ProjectDto,
} from "@thatlad/framework/client"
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"

import { formatFieldErrors, zodFieldErrors } from "./form-utils"

const registerConnectionSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
  connectionUrl: z.string().trim().min(1, "Connection URL is required"),
})

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

export default function DatabasePage(): ReactElement {
  const platform = usePlatformClient()
  const database = useDatabaseClient()
  const [organizations, setOrganizations] = useState<OrganizationDto[]>([])
  const [organizationId, setOrganizationId] = useState("")
  const [projects, setProjects] = useState<ProjectDto[]>([])
  const [projectId, setProjectId] = useState("")
  const [connections, setConnections] = useState<DatabaseConnectionRef[]>([])
  const [error, setError] = useState<string | null>(null)

  const refreshConnections = useCallback(
    async (nextProjectId: string) => {
      if (!nextProjectId) {
        setConnections([])
        return
      }
      const result = await database.listConnections(nextProjectId)
      setConnections(result.items)
    },
    [database]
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
        setProjectId("")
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
    let cancelled = false
    void (async () => {
      try {
        await refreshConnections(projectId)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load connections"
          )
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [projectId, refreshConnections])

  const form = useForm({
    defaultValues: {
      label: "",
      connectionUrl: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = registerConnectionSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!projectId) return
      setError(null)
      try {
        await database.registerConnection({
          projectId,
          label: value.label.trim(),
          connectionUrl: value.connectionUrl.trim(),
          engine: "postgres",
        })
        form.reset()
        await refreshConnections(projectId)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Register failed")
      }
    },
  })

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Database</h1>
        <p className="text-sm text-muted-foreground">
          Register BYO Postgres connections for a Project. After save, only the
          label and opaque vault ref are shown — never the connection string.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project</CardTitle>
          <CardDescription>
            Connections are scoped to one Project under an Organization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="db-org">Organization</FieldLabel>
              <select
                id="db-org"
                value={organizationId}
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
            </Field>
            <Field>
              <FieldLabel htmlFor="db-project">Project</FieldLabel>
              <select
                id="db-project"
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
                className={selectClassName}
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
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Register connection</CardTitle>
          <CardDescription>
            The URL is sent once and vaulted server-side. It is not echoed back
            in the list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="label">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="db-label">Label</FieldLabel>
                      <Input
                        id="db-label"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="Primary app DB"
                        autoComplete="off"
                      />
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="connectionUrl">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="db-url">Connection URL</FieldLabel>
                      <Textarea
                        id="db-url"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="postgresql://user:pass@host:5432/dbname"
                        rows={3}
                        className="font-mono text-xs"
                        autoComplete="off"
                      />
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
            </FieldGroup>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={Boolean(isSubmitting) || !projectId}
                >
                  Register connection
                </Button>
              )}
            </form.Subscribe>
          </form>
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {connections.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No connections yet</EmptyTitle>
            <EmptyDescription>
              Register a BYO Postgres URL for this Project to get an opaque
              vault ref.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {connections.map((connection) => (
            <li key={connection.id}>
              <Card size="sm">
                <CardContent className="flex flex-col gap-2 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{connection.label}</span>
                    <Badge variant="secondary">{connection.engine}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono">
                      {connection.connectionRef}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {connection.id}
                    </span>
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
