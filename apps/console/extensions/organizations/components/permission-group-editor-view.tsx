import { ArrowLeftIcon } from "@phosphor-icons/react"
import { useForm } from "@tanstack/react-form"
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
} from "react"
import { z } from "zod"

import { CONSOLE_PERMISSIONS, PERMISSION_WILDCARD } from "@thatlad/config"
import {
  usePlatformClient,
  type OrganizationMember,
  type PermissionGroup,
} from "@thatlad/framework/client"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"

import { useConsoleHost } from "@/host"
import { toastAuthError } from "@/lib/auth-errors"
import { usePermissions } from "@/permissions/can"

import { setOrganizationsView } from "../hooks/view-store"
import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"
import { memberPrimaryLabel } from "../utils/member-display"

const metaSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  description: z.string(),
})

function groupCatalogByResource(): Record<string, string[]> {
  const groups: Record<string, string[]> = {}
  for (const permission of CONSOLE_PERMISSIONS) {
    const [resource] = permission.split(".")
    const key = resource ?? "other"
    groups[key] ??= []
    groups[key].push(permission)
  }
  return groups
}

type PermissionGroupEditorViewProps = {
  groupId: string
}

export function PermissionGroupEditorView({
  groupId,
}: PermissionGroupEditorViewProps): ReactElement {
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()
  const { permissions, refetch: refetchPermissions } = usePermissions()
  const canManage = permissions?.includes(PERMISSION_WILDCARD) ?? false
  const [group, setGroup] = useState<PermissionGroup | null>(null)
  const [members, setMembers] = useState<OrganizationMember[]>([])
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [loadFailed, setLoadFailed] = useState(false)
  const [savingPermissions, setSavingPermissions] = useState(false)
  const [memberBusyId, setMemberBusyId] = useState<string | null>(null)

  const catalogByResource = useMemo(() => groupCatalogByResource(), [])

  const load = useCallback(async () => {
    const [groupResult, membersResult] = await Promise.all([
      platform.getPermissionGroup(organizationId, groupId),
      platform.listMembers(organizationId),
    ])
    setGroup(groupResult)
    setSelectedPermissions(groupResult.permissions)
    setMembers(membersResult.items)
  }, [groupId, organizationId, platform])

  useEffect(() => {
    setLoadFailed(false)
    void load().catch((err: unknown) => {
      setLoadFailed(true)
      toastAuthError(err, "Failed to load group")
    })
  }, [load])

  const form = useForm({
    defaultValues: {
      name: group?.name ?? "",
      description: group?.description ?? "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = metaSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!canManage) return
      try {
        const updated = await platform.updatePermissionGroup(
          organizationId,
          groupId,
          {
            name: value.name.trim(),
            description: value.description.trim() || null,
          }
        )
        setGroup(updated)
      } catch (err) {
        toastAuthError(err, "Failed to save details")
      }
    },
  })

  useEffect(() => {
    if (!group) return
    form.setFieldValue("name", group.name)
    form.setFieldValue("description", group.description ?? "")
    // Sync once when the loaded group identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- form API is stable enough for this hydrate
  }, [group?.id])

  function togglePermission(permission: string, checked: boolean) {
    setSelectedPermissions((current) =>
      checked
        ? [...new Set([...current, permission])]
        : current.filter((item) => item !== permission)
    )
  }

  async function savePermissions(): Promise<void> {
    if (!canManage) return
    setSavingPermissions(true)
    try {
      const updated = await platform.replacePermissionGroupPermissions(
        organizationId,
        groupId,
        selectedPermissions
      )
      setGroup(updated)
      setSelectedPermissions(updated.permissions)
      await refetchPermissions()
    } catch (err) {
      toastAuthError(err, "Failed to save permissions")
    } finally {
      setSavingPermissions(false)
    }
  }

  async function toggleMember(
    consoleUserId: string,
    assigned: boolean
  ): Promise<void> {
    if (!canManage) return
    setMemberBusyId(consoleUserId)
    try {
      const updated = assigned
        ? await platform.removePermissionGroupMember(
            organizationId,
            groupId,
            consoleUserId
          )
        : await platform.addPermissionGroupMember(
            organizationId,
            groupId,
            consoleUserId
          )
      setGroup(updated)
      await refetchPermissions()
    } catch (err) {
      toastAuthError(err, "Failed to update members")
    } finally {
      setMemberBusyId(null)
    }
  }

  if (!group) {
    return (
      <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          onClick={() => setOrganizationsView("permission-groups")}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back
        </Button>
        <p className="text-sm text-muted-foreground">
          {loadFailed ? "Couldn’t load this permission group." : "Loading…"}
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          onClick={() => setOrganizationsView("permission-groups")}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Permission groups
        </Button>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {group.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose permissions and who receives them.
          </p>
        </div>
      </div>

      <section className="flex max-w-xl flex-col gap-3">
        <h2 className="text-sm font-medium">Details</h2>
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
                    <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                    <Input
                      id={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      disabled={!canManage}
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
                    disabled={!canManage}
                    rows={3}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>
          {canManage ? (
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  size="sm"
                  className="w-fit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving…" : "Save details"}
                </Button>
              )}
            </form.Subscribe>
          ) : null}
        </form>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium">Permissions</h2>
          {canManage ? (
            <Button
              type="button"
              size="sm"
              disabled={savingPermissions}
              onClick={() => {
                void savePermissions()
              }}
            >
              {savingPermissions ? "Saving…" : "Save permissions"}
            </Button>
          ) : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Object.entries(catalogByResource).map(([resource, permissions]) => (
            <div
              key={resource}
              className="flex flex-col gap-2 border border-border p-3"
            >
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {resource}
              </p>
              <ul className="flex flex-col gap-2">
                {permissions.map((permission) => {
                  const checked = selectedPermissions.includes(permission)
                  return (
                    <li key={permission} className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        disabled={!canManage}
                        onCheckedChange={(value) => {
                          togglePermission(permission, value === true)
                        }}
                        aria-label={permission}
                      />
                      <span className="font-mono text-xs">{permission}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Members</h2>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Invite members to this Organization before assigning them here.
          </p>
        ) : (
          <ul className="flex max-w-xl flex-col gap-2">
            {members.map((member) => {
              const assigned = group.memberIds.includes(member.consoleUserId)
              return (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 border border-border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {memberPrimaryLabel(member)}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground capitalize">
                      {member.email?.trim() &&
                      member.email.trim() !== memberPrimaryLabel(member)
                        ? `${member.email} · ${member.role}`
                        : member.role}
                    </p>
                  </div>
                  {canManage ? (
                    <Button
                      type="button"
                      size="sm"
                      variant={assigned ? "outline" : "default"}
                      disabled={memberBusyId === member.consoleUserId}
                      onClick={() => {
                        void toggleMember(member.consoleUserId, assigned)
                      }}
                    >
                      {assigned ? "Remove" : "Add"}
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {assigned ? "Assigned" : "—"}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
