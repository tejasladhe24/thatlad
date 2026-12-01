import { useForm } from "@tanstack/react-form"
import { useCallback, useEffect, useState, type ReactElement } from "react"
import { z } from "zod"

import {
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

const createProjectSchema = z.object({
  organizationId: z.string().min(1, "Organization is required"),
  name: z.string().trim().min(1, "Name is required"),
})

function formatFieldErrors(errors: unknown[]): string {
  return errors
    .map((error) => {
      if (typeof error === "string") return error
      if (
        error &&
        typeof error === "object" &&
        "message" in error &&
        typeof (error as { message: unknown }).message === "string"
      ) {
        return (error as { message: string }).message
      }
      return null
    })
    .filter((message): message is string => Boolean(message))
    .join(", ")
}

function zodFieldErrors(
  issues: { path: PropertyKey[]; message: string }[]
): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "")
    if (key && !fields[key]) fields[key] = issue.message
  }
  return fields
}

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

export default function ProjectsPage(): ReactElement {
  const platform = usePlatformClient()
  const [organizations, setOrganizations] = useState<OrganizationDto[]>([])
  const [projects, setProjects] = useState<ProjectDto[]>([])
  const [error, setError] = useState<string | null>(null)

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

  const form = useForm({
    defaultValues: {
      organizationId: "",
      name: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = createProjectSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await platform.createProject({
          organizationId: value.organizationId,
          name: value.name.trim(),
          modules: ["auth"],
        })
        form.setFieldValue("name", "")
        await refreshProjects(value.organizationId)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Create failed")
      }
    },
  })

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const result = await platform.listOrganizations()
        if (cancelled) return
        setOrganizations(result.items)
        const firstId = result.items[0]?.id || ""
        if (firstId && !form.getFieldValue("organizationId")) {
          form.setFieldValue("organizationId", firstId)
          await refreshProjects(firstId)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load orgs")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [platform, form, refreshProjects])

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
              <form.Field name="organizationId">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="org">Organization</FieldLabel>
                      <select
                        id="org"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) => {
                          const next = event.target.value
                          field.handleChange(next)
                          void refreshProjects(next).catch((err: unknown) => {
                            setError(
                              err instanceof Error
                                ? err.message
                                : "Failed to load projects"
                            )
                          })
                        }}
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
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="name">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="project-name">
                        Project name
                      </FieldLabel>
                      <Input
                        id="project-name"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="model-router"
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
            <form.Subscribe
              selector={(state) => [
                state.isSubmitting,
                state.values.organizationId,
              ]}
            >
              {([isSubmitting, organizationId]) => (
                <Button
                  type="submit"
                  disabled={Boolean(isSubmitting) || !organizationId}
                >
                  Create project
                </Button>
              )}
            </form.Subscribe>
          </form>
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
