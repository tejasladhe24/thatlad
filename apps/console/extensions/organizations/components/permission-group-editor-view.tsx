import { ArrowLeftIcon } from "@phosphor-icons/react"
import { useForm } from "@tanstack/react-form"
import { useNavigate } from "@tanstack/react-router"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from "react"
import { z } from "zod"

import { PERMISSION_WILDCARD } from "@thatlad/config"
import {
  usePlatformClient,
  type OrganizationMember,
  type PermissionGroup,
} from "@thatlad/framework/client"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { Textarea } from "@workspace/ui/components/textarea"

import { useConsoleHost } from "@/host"
import { toastAuthError } from "@/lib/auth-errors"
import { usePermissions } from "@/permissions/can"

import { organizationPermissionGroupsPath } from "../utils/organization-paths"
import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"
import { PermissionGroupMembersPanel } from "./permission-group-members-panel"
import { PermissionGroupPermissionsPanel } from "./permission-group-permissions-panel"

const metaSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  description: z.string(),
})

type PermissionGroupEditorViewProps = {
  groupId: string
}

export function PermissionGroupEditorView({
  groupId,
}: PermissionGroupEditorViewProps): ReactElement {
  const navigate = useNavigate()
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()
  const { permissions, refetch: refetchPermissions } = usePermissions()
  const canManage = permissions?.includes(PERMISSION_WILDCARD) ?? false
  const [group, setGroup] = useState<PermissionGroup | null>(null)
  const [members, setMembers] = useState<OrganizationMember[]>([])
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [loadFailed, setLoadFailed] = useState(false)
  const [memberBusyId, setMemberBusyId] = useState<string | null>(null)
  const selectedPermissionsRef = useRef(selectedPermissions)

  useEffect(() => {
    selectedPermissionsRef.current = selectedPermissions
  }, [selectedPermissions])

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
        const [updatedMeta, updatedPermissions] = await Promise.all([
          platform.updatePermissionGroup(organizationId, groupId, {
            name: value.name.trim(),
            description: value.description.trim() || null,
          }),
          platform.replacePermissionGroupPermissions(
            organizationId,
            groupId,
            selectedPermissionsRef.current
          ),
        ])
        setGroup({
          ...updatedMeta,
          permissions: updatedPermissions.permissions,
          memberIds: updatedPermissions.memberIds,
        })
        setSelectedPermissions(updatedPermissions.permissions)
        await refetchPermissions()
      } catch (err) {
        toastAuthError(err, "Failed to save permission group")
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

  function toggleResourcePermissions(
    permissions: string[],
    checked: boolean
  ): void {
    setSelectedPermissions((current) => {
      if (checked) {
        return [...new Set([...current, ...permissions])]
      }
      const remove = new Set(permissions)
      return current.filter((item) => !remove.has(item))
    })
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
          onClick={() => {
            void navigate({ href: organizationPermissionGroupsPath })
          }}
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
          onClick={() => {
            void navigate({ href: organizationPermissionGroupsPath })
          }}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Permission groups
        </Button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {group.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Choose permissions and who receives them.
            </p>
          </div>
          {canManage ? (
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="button"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => {
                    void form.handleSubmit()
                  }}
                >
                  {isSubmitting ? "Saving…" : "Save"}
                </Button>
              )}
            </form.Subscribe>
          ) : null}
        </div>
      </div>

      <section className="flex flex-col gap-3">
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
        </form>
      </section>

      <Tabs defaultValue="permissions" className="gap-4">
        <TabsList>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="permissions">
          <PermissionGroupPermissionsPanel
            canManage={canManage}
            selectedPermissions={selectedPermissions}
            onTogglePermission={togglePermission}
            onToggleResource={toggleResourcePermissions}
          />
        </TabsContent>

        <TabsContent value="members">
          <PermissionGroupMembersPanel
            members={members}
            assignedIds={group.memberIds}
            canManage={canManage}
            busyMemberId={memberBusyId}
            onToggleMember={(consoleUserId, assigned) => {
              void toggleMember(consoleUserId, assigned)
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
