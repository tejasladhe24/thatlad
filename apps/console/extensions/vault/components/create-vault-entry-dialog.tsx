import { useForm } from "@tanstack/react-form"
import { useEffect, type ReactElement } from "react"
import { z } from "zod"

import type { Project } from "@thatlad/framework/client"
import { useVaultClient } from "@thatlad/framework/client"
import { VAULT_SECRET_MIN_LENGTH } from "@thatlad/vault"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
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

import type { VaultEnvironment } from "../types"
import { ENVIRONMENT_LABEL } from "../utils/format"
import { ALL_ENVIRONMENTS } from "../utils/filter-entries"
import {
  formatFieldErrors,
  isFieldInvalid,
  zodFieldErrors,
} from "../utils/form-utils"

const createVaultEntrySchema = z.object({
  projectId: z.string().trim().min(1, "Project is required"),
  name: z.string().trim().min(1, "Name is required"),
  environments: z
    .array(z.enum(["production", "preview", "development"]))
    .min(1, "Select at least one environment"),
  value: z
    .string()
    .min(
      VAULT_SECRET_MIN_LENGTH,
      `Value must be at least ${VAULT_SECRET_MIN_LENGTH} characters`
    ),
})

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

type CreateVaultEntryDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationId: string
  projects: Project[]
  onCreated: () => Promise<void>
  onError: (message: string) => void
}

export function CreateVaultEntryDialog({
  open,
  onOpenChange,
  organizationId,
  projects,
  onCreated,
  onError,
}: CreateVaultEntryDialogProps): ReactElement {
  const vault = useVaultClient()

  const form = useForm({
    defaultValues: {
      projectId: projects[0]?.id ?? "",
      name: "",
      environments: ["production"] as VaultEnvironment[],
      value: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = createVaultEntrySchema.safeParse(value)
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
        await vault.createEntry({
          organizationId,
          projectId: value.projectId,
          name: value.name.trim(),
          environments: value.environments,
          value: value.value,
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
    form.setFieldValue("projectId", projects[0]?.id ?? "")
  }, [open, form, projects])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add vault entry</DialogTitle>
          <DialogDescription>
            The value is sent once and stored in the platform vault stub. After
            save, only the name and metadata are shown.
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
            <form.Field name="projectId">
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="vault-project">Project</FieldLabel>
                    <select
                      id="vault-project"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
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
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="vault-name">Name</FieldLabel>
                    <Input
                      id="vault-name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="API_KEY"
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

            <form.Field name="environments">
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel>Environments</FieldLabel>
                    <div className="flex flex-col gap-2">
                      {ALL_ENVIRONMENTS.map((env) => {
                        const checked = field.state.value.includes(env)
                        return (
                          <label
                            key={env}
                            className="flex items-center gap-2 text-sm"
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(next) => {
                                const on = Boolean(next)
                                field.handleChange(
                                  on
                                    ? [...field.state.value, env]
                                    : field.state.value.filter(
                                        (item) => item !== env
                                      )
                                )
                              }}
                            />
                            {ENVIRONMENT_LABEL[env]}
                          </label>
                        )
                      })}
                    </div>
                    {isInvalid ? (
                      <FieldError>
                        {formatFieldErrors(field.state.meta.errors)}
                      </FieldError>
                    ) : null}
                  </Field>
                )
              }}
            </form.Field>

            <form.Field
              name="value"
              validators={{
                onChange: ({ value }) => {
                  if (value.length < VAULT_SECRET_MIN_LENGTH) {
                    return `Value must be at least ${VAULT_SECRET_MIN_LENGTH} characters`
                  }
                  return undefined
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
                    <FieldLabel htmlFor="vault-value">Value</FieldLabel>
                    <Textarea
                      id="vault-value"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="Paste the secret"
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
                  disabled={Boolean(isSubmitting) || projects.length === 0}
                >
                  Add entry
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
