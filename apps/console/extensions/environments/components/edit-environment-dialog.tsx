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
  zodFieldErrors,
} from "../utils/form-utils"

const editEnvironmentSchema = z.object({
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

type EditEnvironmentDialogProps = {
  environment: ProjectEnvironment | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdated: () => Promise<void>
  onError: (message: string) => void
}

export function EditEnvironmentDialog({
  environment,
  open,
  onOpenChange,
  onUpdated,
  onError,
}: EditEnvironmentDialogProps): ReactElement {
  const environments = useEnvironmentsClient()

  const form = useForm({
    defaultValues: {
      name: environment?.name ?? "",
      slug: environment?.slug ?? "",
      branch: environment?.branch ?? "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = editEnvironmentSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!environment) return
      try {
        await environments.updateEnvironment({
          id: environment.id,
          name: value.name.trim(),
          slug: value.slug.trim(),
          branch: value.branch.trim(),
        })
        form.reset()
        onOpenChange(false)
        await onUpdated()
      } catch (err) {
        onError(err instanceof Error ? err.message : "Update failed")
      }
    },
  })

  useEffect(() => {
    if (!open || !environment) {
      form.reset()
      return
    }
    form.setFieldValue("name", environment.name)
    form.setFieldValue("slug", environment.slug)
    form.setFieldValue("branch", environment.branch)
  }, [open, environment, form])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit environment</DialogTitle>
          <DialogDescription>
            Update the name, slug, or git branch for this environment.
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
            <form.Field name="name">
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="edit-env-name">Name</FieldLabel>
                    <Input
                      id="edit-env-name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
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
                    <FieldLabel htmlFor="edit-env-slug">Slug</FieldLabel>
                    <Input
                      id="edit-env-slug"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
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
                    <FieldLabel htmlFor="edit-env-branch">
                      Git branch
                    </FieldLabel>
                    <Input
                      id="edit-env-branch"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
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
                <Button
                  type="submit"
                  disabled={Boolean(isSubmitting) || !environment}
                >
                  Save
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
