import { useForm } from "@tanstack/react-form"
import { useEffect, useMemo, useState, type ReactElement } from "react"
import { z } from "zod"

import type { ProjectEnvironment } from "@thatlad/environments"
import { useEnvironmentsClient, type Project } from "@thatlad/framework/client"
import { useVaultClient } from "@thatlad/framework/client"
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

import {
  formatFieldErrors,
  isFieldInvalid,
  zodFieldErrors,
} from "../utils/form-utils"

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

type EnvironmentOption = {
  value: string
  label: string
}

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
  const environmentsClient = useEnvironmentsClient()
  const environmentAnchor = useComboboxAnchor()
  const [projectEnvironments, setProjectEnvironments] = useState<
    ProjectEnvironment[]
  >([])
  const [loadingEnvironments, setLoadingEnvironments] = useState(false)

  const form = useForm({
    defaultValues: {
      projectId: projects[0]?.id ?? "",
      name: "",
      environments: [] as string[],
      value: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const schema = z.object({
          projectId: z.string().trim().min(1, "Project is required"),
          name: z.string().trim().min(1, "Name is required"),
          environments: z
            .array(z.string().trim().min(1))
            .min(1, "Select at least one environment"),
          value: z
            .string()
            .min(
              VAULT_SECRET_MIN_LENGTH,
              `Value must be at least ${VAULT_SECRET_MIN_LENGTH} characters`
            ),
        })
        const result = schema.safeParse(value)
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

  const selectedProjectId = form.state.values.projectId

  useEffect(() => {
    if (!open) {
      form.reset()
      setProjectEnvironments([])
      return
    }
    form.setFieldValue("projectId", projects[0]?.id ?? "")
    form.setFieldValue("environments", [])
  }, [open, form, projects])

  useEffect(() => {
    if (!open || !selectedProjectId) {
      setProjectEnvironments([])
      return
    }
    let cancelled = false
    setLoadingEnvironments(true)
    void (async () => {
      try {
        const result = await environmentsClient.listByProject(selectedProjectId)
        if (cancelled) return
        const sorted = [...result.items].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
        setProjectEnvironments(sorted)
        form.setFieldValue("environments", sorted[0] ? [sorted[0].id] : [])
      } catch (err) {
        if (!cancelled) {
          setProjectEnvironments([])
          onError(
            err instanceof Error ? err.message : "Failed to load environments"
          )
        }
      } finally {
        if (!cancelled) setLoadingEnvironments(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open, selectedProjectId, environmentsClient, form, onError])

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
          <DialogTitle>Add vault entry</DialogTitle>
          <DialogDescription>
            Add a secret for this Project. The value is hidden after you save.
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
                const selected = environmentItems.filter((item) =>
                  field.state.value.includes(item.value)
                )
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel>Environments</FieldLabel>
                    {loadingEnvironments ? (
                      <p className="text-sm text-muted-foreground">
                        Loading environments…
                      </p>
                    ) : environmentItems.length === 0 ? (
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
                  disabled={
                    Boolean(isSubmitting) ||
                    projects.length === 0 ||
                    environmentItems.length === 0
                  }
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
