import { useForm } from "@tanstack/react-form"
import { useNavigate } from "@tanstack/react-router"
import { type ReactElement } from "react"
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
import { Textarea } from "@workspace/ui/components/textarea"

import { useConsoleHost } from "@/host"
import { reportError } from "@thatlad/framework/shell"

import { organizationPermissionGroupPath } from "../utils/organization-paths"
import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"

const createSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  description: z.string(),
})

type CreatePermissionGroupDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreatePermissionGroupDialog({
  open,
  onOpenChange,
}: CreatePermissionGroupDialogProps): ReactElement {
  const navigate = useNavigate()
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()

  const form = useForm({
    defaultValues: { name: "", description: "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = createSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      try {
        const group = await platform.createPermissionGroup(organizationId, {
          name: value.name.trim(),
          description: value.description.trim() || null,
        })
        form.reset()
        onOpenChange(false)
        void navigate({
          href: organizationPermissionGroupPath(group.id),
        })
      } catch (err) {
        reportError(err, "Couldn’t create permission group")
      }
    },
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          form.reset()
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create permission group</DialogTitle>
          <DialogDescription>
            Name the group, then choose which permissions it grants.
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          className="flex flex-col gap-4"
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
                    <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                    <Input
                      id={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="Deployers"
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

            <form.Field name="description">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                  <Textarea
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="Optional"
                    rows={3}
                  />
                </Field>
              )}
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
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating…" : "Create"}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
