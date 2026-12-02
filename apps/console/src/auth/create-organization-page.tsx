import { useForm } from "@tanstack/react-form"
import { useState, type ReactElement } from "react"
import { z } from "zod"

import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

const schema = z.object({
  name: z.string().trim().min(1, "Organization name is required"),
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

export function CreateOrganizationPage({
  onCreate,
  onCancel,
}: {
  onCreate: (name: string) => Promise<void>
  onCancel?: () => void
}): ReactElement {
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { name: "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = schema.safeParse(value)
        if (result.success) return undefined
        const fields: Record<string, string> = {}
        for (const issue of result.error.issues) {
          const key = String(issue.path[0] ?? "")
          if (key && !fields[key]) fields[key] = issue.message
        }
        return { fields }
      },
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        await onCreate(value.name.trim())
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : "Failed to create Organization"
        )
      }
    },
  })

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold tracking-tight">
            Create an Organization
          </h1>
          <p className="text-sm text-muted-foreground">
            Console Organizations are Plane A client boundaries. You become the
            first Member with the owner role.
          </p>
        </div>
        <form
          noValidate
          className="flex flex-col gap-3"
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
                    <FieldLabel htmlFor="create-org-name">Name</FieldLabel>
                    <Input
                      id="create-org-name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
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
          {serverError ? (
            <p className="text-sm text-destructive" role="alert">
              {serverError}
            </p>
          ) : null}
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Creating…" : "Create Organization"}
              </Button>
            )}
          </form.Subscribe>
        </form>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Back to Organizations
          </Button>
        ) : null}
      </div>
    </div>
  )
}
