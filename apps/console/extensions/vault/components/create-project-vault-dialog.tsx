import { useForm } from "@tanstack/react-form"
import { useEffect, type ReactElement } from "react"
import { z } from "zod"

import type { Project } from "@thatlad/framework/client"
import { useVaultClient } from "@thatlad/framework/client"
import { VAULT_BACKEND_IDS, type VaultBackendId } from "@thatlad/vault"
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

import { BACKEND_HELPER, BACKEND_LABEL } from "../utils/backend-labels"
import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"

const createProjectVaultSchema = z.object({
  backendId: z.enum([
    "file",
    "aws-secrets-manager",
    "gcp-secret-manager",
    "cloudflare-secrets",
    "hashicorp-vault",
  ]),
})

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

type CreateProjectVaultDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationId: string
  project: Project | null
  onCreated: () => Promise<void>
  onError: (message: string) => void
}

export function CreateProjectVaultDialog({
  open,
  onOpenChange,
  organizationId,
  project,
  onCreated,
  onError,
}: CreateProjectVaultDialogProps): ReactElement {
  const vault = useVaultClient()

  const form = useForm({
    defaultValues: {
      backendId: "file" as VaultBackendId,
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = createProjectVaultSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!organizationId || !project) {
        onError("Project is required")
        return
      }
      try {
        await vault.createProjectVault({
          organizationId,
          projectId: project.id,
          backendId: value.backendId,
        })
        form.reset()
        onOpenChange(false)
        await onCreated()
      } catch (err) {
        onError(err instanceof Error ? err.message : "Create vault failed")
      }
    },
  })

  useEffect(() => {
    if (!open) {
      form.reset()
    }
  }, [open, form])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create project vault</DialogTitle>
          <DialogDescription>
            Each Project has one vault. Pick a backend — only File can store
            secrets today; other providers are stubs until later tickets.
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
            <Field>
              <FieldLabel>Project</FieldLabel>
              <p className="text-sm">{project?.name ?? "—"}</p>
            </Field>

            <form.Field name="backendId">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="create-vault-backend">
                      Backend
                    </FieldLabel>
                    <select
                      id="create-vault-backend"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(
                          event.target.value as VaultBackendId
                        )
                      }
                      className={selectClassName}
                    >
                      {VAULT_BACKEND_IDS.map((id) => (
                        <option key={id} value={id}>
                          {BACKEND_LABEL[id]}
                        </option>
                      ))}
                    </select>
                    <FieldDescription>
                      {BACKEND_HELPER[field.state.value]}
                    </FieldDescription>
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
                  disabled={Boolean(isSubmitting) || !project}
                >
                  Create vault
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
