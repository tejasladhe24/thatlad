import { useForm } from "@tanstack/react-form"
import { useEffect, type ReactElement } from "react"
import { z } from "zod"

import type { ProjectEnvironment } from "@thatlad/environments"
import { useEnvironmentsClient } from "@thatlad/framework/client"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import {
  formatFieldErrors,
  isFieldInvalid,
  slugifyName,
  zodFieldErrors,
} from "../utils/form-utils"

const createEnvironmentSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens"
    ),
  branch: z.string().trim().min(1, "Branch is required"),
})

type CreateEnvironmentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationId: string
  projectId: string
  /** When set, create a new environment branched from this one. */
  baseEnvironment?: ProjectEnvironment | null
  onCreated: () => Promise<void>
  onError: (message: string) => void
}

function defaultsFromBase(base: ProjectEnvironment | null | undefined): {
  name: string
  slug: string
  branch: string
} {
  if (!base) {
    return { name: "", slug: "", branch: "" }
  }
  const name = `${base.name} branch`
  return {
    name,
    slug: slugifyName(name),
    branch: `${base.branch}-`,
  }
}

export function CreateEnvironmentDialog({
  open,
  onOpenChange,
  organizationId,
  projectId,
  baseEnvironment = null,
  onCreated,
  onError,
}: CreateEnvironmentDialogProps): ReactElement {
  const environments = useEnvironmentsClient()
  const branching = baseEnvironment !== null

  const form = useForm({
    defaultValues: defaultsFromBase(baseEnvironment),
    validators: {
      onSubmit: ({ value }) => {
        const result = createEnvironmentSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!organizationId || !projectId) {
        onError("Project is required")
        return
      }
      try {
        await environments.createEnvironment({
          organizationId,
          projectId,
          name: value.name.trim(),
          slug: value.slug.trim(),
          branch: value.branch.trim(),
        })
        form.reset()
        onOpenChange(false)
        await onCreated()
      } catch (err) {
        onError(err instanceof Error ? err.message : "Create failed")
      }
    },
  })

  useEffect(() => {
    if (!open) {
      form.reset()
      return
    }
    const next = defaultsFromBase(baseEnvironment)
    form.setFieldValue("name", next.name)
    form.setFieldValue("slug", next.slug)
    form.setFieldValue("branch", next.branch)
  }, [open, baseEnvironment, form])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {branching ? "Create branched environment" : "Add environment"}
          </DialogTitle>
          <DialogDescription>
            {branching && baseEnvironment
              ? `Based on ${baseEnvironment.name} (${baseEnvironment.branch}). Choose a name and the new git branch.`
              : "Name an environment and map it to an exact git branch."}
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field
              name="name"
              listeners={{
                onChange: ({ value }) => {
                  form.setFieldValue("slug", slugifyName(value))
                },
              }}
            >
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="env-name">Name</FieldLabel>
                    <Input
                      id="env-name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder={branching ? "Feature preview" : "Staging"}
                      autoComplete="off"
                      autoFocus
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

            <form.Field name="slug">
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="env-slug">Slug</FieldLabel>
                    <Input
                      id="env-slug"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="feature-preview"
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

            <form.Field name="branch">
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="env-branch">Git branch</FieldLabel>
                    <Input
                      id="env-branch"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder={
                        branching && baseEnvironment
                          ? `${baseEnvironment.branch}-feature`
                          : "staging"
                      }
                      autoComplete="off"
                      className="font-mono text-xs"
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

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" disabled={Boolean(isSubmitting)}>
                  {branching
                    ? "Create branched environment"
                    : "Add environment"}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
