import { useForm } from "@tanstack/react-form"
import { useEffect, useMemo, useState, type ReactElement } from "react"
import { z } from "zod"

import type { ProjectEnvironment } from "@thatlad/environments"
import {
  useEnvironmentsClient,
  useVaultClient,
} from "@thatlad/framework/client"
import { VAULT_SECRET_MIN_LENGTH } from "@thatlad/vault"
import { Button } from "@workspace/ui/components/button"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@workspace/ui/components/combobox"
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

import type { VaultEntry } from "../types"
import {
  formatFieldErrors,
  isFieldInvalid,
  zodFieldErrors,
} from "../utils/form-utils"

type EnvironmentOption = {
  value: string
  label: string
}

const editVaultEntrySchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  environments: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one environment"),
  value: z
    .string()
    .refine(
      (value) => value.length === 0 || value.length >= VAULT_SECRET_MIN_LENGTH,
      `Value must be at least ${VAULT_SECRET_MIN_LENGTH} characters`
    ),
})

type EditVaultEntryDialogProps = {
  entry: VaultEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdated: () => Promise<void>
  onError: (message: string) => void
}

export function EditVaultEntryDialog({
  entry,
  open,
  onOpenChange,
  onUpdated,
  onError,
}: EditVaultEntryDialogProps): ReactElement {
  const vault = useVaultClient()
  const environmentsClient = useEnvironmentsClient()
  const environmentAnchor = useComboboxAnchor()
  const [projectEnvironments, setProjectEnvironments] = useState<
    ProjectEnvironment[]
  >([])

  const form = useForm({
    defaultValues: {
      name: entry?.name ?? "",
      environments: (entry?.environments ?? []) as string[],
      value: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = editVaultEntrySchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!entry) return
      try {
        await vault.updateEntry({
          id: entry.id,
          name: value.name.trim(),
          environments: value.environments,
          value: value.value.trim() ? value.value : undefined,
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
    if (!open || !entry) {
      form.reset()
      setProjectEnvironments([])
      return
    }
    form.setFieldValue("name", entry.name)
    form.setFieldValue("environments", entry.environments)
    form.setFieldValue("value", "")

    let cancelled = false
    void (async () => {
      try {
        const result = await environmentsClient.listByProject(entry.projectId)
        if (cancelled) return
        setProjectEnvironments(
          [...result.items].sort((a, b) => a.name.localeCompare(b.name))
        )
      } catch (err) {
        if (!cancelled) {
          setProjectEnvironments([])
          onError(
            err instanceof Error ? err.message : "Failed to load environments"
          )
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open, entry, form, environmentsClient, onError])

  const environmentItems: EnvironmentOption[] = useMemo(
    () =>
      projectEnvironments.map((item) => ({
        value: item.id,
        label: item.name,
      })),
    [projectEnvironments]
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit vault entry</DialogTitle>
          <DialogDescription>
            Leave the value blank to keep the current secret.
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
                    <FieldLabel htmlFor="vault-edit-name">Name</FieldLabel>
                    <Input
                      id="vault-edit-name"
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

            <form.Field name="environments">
              {(field) => {
                const isInvalid = isFieldInvalid(
                  field.state.meta,
                  form.state.submissionAttempts
                )
                const selected = environmentItems.filter((item) =>
                  field.state.value.includes(item.value)
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel>Environments</FieldLabel>
                    {environmentItems.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No environments for this Project yet. Add them under
                        Environments first.
                      </p>
                    ) : (
                      <Combobox
                        multiple
                        items={environmentItems}
                        value={selected}
                        onValueChange={(next) => {
                          field.handleChange(
                            Array.isArray(next)
                              ? next.map((item) => item.value)
                              : []
                          )
                        }}
                        itemToStringLabel={(item) => item.label}
                        itemToStringValue={(item) => item.value}
                        isItemEqualToValue={(a, b) => a.value === b.value}
                      >
                        <ComboboxChips
                          ref={environmentAnchor}
                          className="w-full min-w-0"
                        >
                          <ComboboxValue>
                            {(values: EnvironmentOption[]) =>
                              values.map((item) => (
                                <ComboboxChip key={item.value}>
                                  {item.label}
                                </ComboboxChip>
                              ))
                            }
                          </ComboboxValue>
                          <ComboboxChipsInput
                            placeholder={
                              selected.length === 0
                                ? "Select environments…"
                                : "Add environment…"
                            }
                            aria-label="Environments"
                            onBlur={field.handleBlur}
                          />
                        </ComboboxChips>
                        <ComboboxContent
                          anchor={environmentAnchor}
                          className="w-56"
                        >
                          <ComboboxEmpty>No environments found</ComboboxEmpty>
                          <ComboboxList>
                            {(item: EnvironmentOption) => (
                              <ComboboxItem key={item.value} value={item}>
                                {item.label}
                              </ComboboxItem>
                            )}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                    )}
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
                  if (
                    value.length > 0 &&
                    value.length < VAULT_SECRET_MIN_LENGTH
                  ) {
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
                    <FieldLabel htmlFor="vault-edit-value">
                      New value (optional)
                    </FieldLabel>
                    <Textarea
                      id="vault-edit-value"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="Leave blank to keep the current value"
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
                  disabled={
                    Boolean(isSubmitting) ||
                    !entry ||
                    environmentItems.length === 0
                  }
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
