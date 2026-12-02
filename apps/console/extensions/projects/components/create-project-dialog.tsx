import { useForm } from "@tanstack/react-form"
import { useEffect, type ReactElement } from "react"
import { z } from "zod"

import { usePlatformClient } from "@thatlad/framework/client"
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
  zodFieldErrors,
} from "../../organizations/utils/form-utils"

const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
})

type CreateProjectDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationId: string
  onCreated: () => Promise<void>
  onError: (message: string) => void
}

export function CreateProjectDialog({
  open,
  onOpenChange,
  organizationId,
  onCreated,
  onError,
}: CreateProjectDialogProps): ReactElement {
  const platform = usePlatformClient()

  const form = useForm({
    defaultValues: { name: "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = createProjectSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!organizationId) {
        onError("Organization is required")
        return
      }
      try {
        await platform.createProject({
          organizationId,
          name: value.name.trim(),
          modules: ["auth"],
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
    if (!open) form.reset()
  }, [open, form])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create project</DialogTitle>
          <DialogDescription>
            New projects start with the auth module enabled.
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
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="project-name">Project name</FieldLabel>
                    <Input
                      id="project-name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="model-router"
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
                  disabled={Boolean(isSubmitting) || !organizationId}
                >
                  Create project
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
