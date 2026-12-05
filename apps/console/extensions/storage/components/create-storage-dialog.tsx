import { useForm } from "@tanstack/react-form"
import { useEffect, type ReactElement } from "react"
import { z } from "zod"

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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import {
  formatFieldErrors,
  zodFieldErrors,
} from "../../organizations/utils/form-utils"
import { createStubStore } from "../stub-stores"

const createStorageSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
})

type CreateStorageDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationId: string
  onCreated: () => void
  onError: (message: string) => void
}

export function CreateStorageDialog({
  open,
  onOpenChange,
  organizationId,
  onCreated,
  onError,
}: CreateStorageDialogProps): ReactElement {
  const form = useForm({
    defaultValues: { name: "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = createStorageSchema.safeParse(value)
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
        createStubStore(organizationId, { name: value.name })
        form.reset()
        onOpenChange(false)
        onCreated()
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
          <DialogTitle>Create storage</DialogTitle>
          <DialogDescription>
            Add a store for Projects in this Organization. Coming soon.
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
                    <FieldLabel htmlFor="storage-name">Name</FieldLabel>
                    <Input
                      id="storage-name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="media-uploads"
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
            <Field>
              <FieldLabel htmlFor="storage-connect-project">
                Connect to Project
              </FieldLabel>
              <Input
                id="storage-connect-project"
                value=""
                placeholder="Select a Project"
                disabled
              />
              <FieldDescription>Coming soon.</FieldDescription>
            </Field>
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
                  Create storage
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
