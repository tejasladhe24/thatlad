import { useForm } from "@tanstack/react-form"
import { useCallback, useEffect, useState, type ReactElement } from "react"
import { z } from "zod"

import { ORG_ROLES, type OrgRole } from "@thatlad/config"
import {
  usePlatformClient,
  type Organization,
  type OrganizationMember,
} from "@thatlad/framework/client"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import { useConsoleHost } from "@/host"

import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"

const inviteSchema = z.object({
  consoleUserId: z.string().trim().min(1, "ConsoleUser id is required"),
  role: z.enum(ORG_ROLES),
})

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

export function MembersView(): ReactElement {
  const platform = usePlatformClient()
  const { consoleUserId: sessionConsoleUserId } = useConsoleHost()
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [organizationId, setOrganizationId] = useState("")
  const [members, setMembers] = useState<OrganizationMember[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null)

  const refreshMembers = useCallback(
    async (orgId: string) => {
      if (!orgId) {
        setMembers([])
        return
      }
      const result = await platform.listMembers(orgId)
      setMembers(result.items)
    },
    [platform]
  )

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const result = await platform.listOrganizations()
        if (cancelled) return
        setOrganizations(result.items)
        setOrganizationId((current) => current || result.items[0]?.id || "")
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load organizations"
          )
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [platform])

  useEffect(() => {
    void refreshMembers(organizationId).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load members")
    })
  }, [organizationId, refreshMembers])

  const form = useForm({
    defaultValues: {
      consoleUserId: "",
      role: "developer" as OrgRole,
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = inviteSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      if (!organizationId) return
      setError(null)
      try {
        await platform.inviteMember(organizationId, {
          consoleUserId: value.consoleUserId.trim(),
          role: value.role,
        })
        form.reset()
        await refreshMembers(organizationId)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Invite failed")
      }
    },
  })

  async function onRoleChange(
    member: OrganizationMember,
    role: OrgRole
  ): Promise<void> {
    if (role === member.role) return
    setBusyMemberId(member.id)
    setError(null)
    try {
      await platform.updateMember(organizationId, member.id, { role })
      await refreshMembers(organizationId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update role failed")
    } finally {
      setBusyMemberId(null)
    }
  }

  async function onRemove(member: OrganizationMember): Promise<void> {
    const confirmed = window.confirm(
      `Remove Member ${member.consoleUserId} from this Organization?`
    )
    if (!confirmed) return
    setBusyMemberId(member.id)
    setError(null)
    try {
      await platform.removeMember(organizationId, member.id)
      await refreshMembers(organizationId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Remove failed")
    } finally {
      setBusyMemberId(null)
    }
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
        <p className="text-sm text-muted-foreground">
          Plane A — invite console collaborators, set OrgRole, or remove a
          Member from an Organization.
        </p>
      </div>

      <Field>
        <FieldLabel htmlFor="members-org">Organization</FieldLabel>
        <select
          id="members-org"
          value={organizationId}
          onChange={(event) => setOrganizationId(event.target.value)}
          className={selectClassName}
        >
          {organizations.length === 0 ? (
            <option value="">Create an organization first</option>
          ) : (
            organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))
          )}
        </select>
      </Field>

      <Card>
        <CardHeader>
          <CardTitle>Invite member</CardTitle>
          <CardDescription>
            Invite by ConsoleUser id and OrgRole (owner, admin, or developer).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="consoleUserId">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="invite-console-user-id">
                        ConsoleUser id
                      </FieldLabel>
                      <div className="flex gap-2">
                        <Input
                          id="invite-console-user-id"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          placeholder="user_…"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={!sessionConsoleUserId}
                          onClick={() =>
                            field.handleChange(sessionConsoleUserId)
                          }
                        >
                          Use my id
                        </Button>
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

              <form.Field name="role">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="invite-role">OrgRole</FieldLabel>
                      <select
                        id="invite-role"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value as OrgRole)
                        }
                        className={selectClassName}
                      >
                        {ORG_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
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
            </FieldGroup>

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={isSubmitting || !organizationId}
                >
                  Invite member
                </Button>
              )}
            </form.Subscribe>
          </form>
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {members.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No members yet</EmptyTitle>
            <EmptyDescription>
              Invite a Member to collaborate on this Organization.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {members.map((member) => {
            const busy = busyMemberId === member.id
            return (
              <li key={member.id}>
                <Card size="sm">
                  <CardContent className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <div className="font-mono text-xs">
                        {member.consoleUserId}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Joined {new Date(member.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{member.role}</Badge>
                      <select
                        aria-label={`OrgRole for ${member.consoleUserId}`}
                        value={member.role}
                        disabled={busy}
                        onChange={(event) =>
                          void onRoleChange(
                            member,
                            event.target.value as OrgRole
                          )
                        }
                        className={selectClassName}
                      >
                        {ORG_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void onRemove(member)}
                      >
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
