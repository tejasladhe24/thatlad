import { useCallback, useEffect, useState, type ReactElement } from "react"

import type { OrgRole } from "@thatlad/config"
import {
  usePlatformClient,
  type OrganizationMember,
} from "@thatlad/framework/client"

import { PERMISSION_WILDCARD } from "@thatlad/config"

import { useConsoleHost } from "@/host"
import { toastAuthError } from "@/lib/auth-errors"
import { usePermissions } from "@/permissions/can"

import { memberDisplayName } from "../utils/member-display"
import { InviteMemberDialog } from "./invite-member-dialog"
import { MembersTable } from "./members-table"

export function MembersView(): ReactElement {
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()
  const { permissions } = usePermissions()
  const canInvite = permissions?.includes(PERMISSION_WILDCARD) ?? false
  const [members, setMembers] = useState<OrganizationMember[]>([])
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)

  const refreshMembers = useCallback(async () => {
    const result = await platform.listMembers(organizationId)
    setMembers(result.items)
  }, [organizationId, platform])

  useEffect(() => {
    void refreshMembers().catch((err: unknown) => {
      toastAuthError(err, "Failed to load members")
    })
  }, [refreshMembers])

  async function onRoleChange(
    member: OrganizationMember,
    role: OrgRole
  ): Promise<void> {
    if (role === member.role) return
    setBusyMemberId(member.id)
    try {
      await platform.updateMember(organizationId, member.id, { role })
      await refreshMembers()
    } catch (err) {
      toastAuthError(err, "Failed to update role")
    } finally {
      setBusyMemberId(null)
    }
  }

  async function onRemove(member: OrganizationMember): Promise<void> {
    if (
      !window.confirm(
        `Remove ${memberDisplayName(member)} from this Organization?`
      )
    ) {
      return
    }
    setBusyMemberId(member.id)
    try {
      await platform.removeMember(organizationId, member.id)
      await refreshMembers()
    } catch (err) {
      toastAuthError(err, "Failed to remove member")
    } finally {
      setBusyMemberId(null)
    }
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
        <p className="text-sm text-muted-foreground">
          People in this Organization and their roles.
        </p>
      </div>

      <MembersTable
        items={members}
        canInvite={canInvite}
        busyMemberId={busyMemberId}
        onInvite={() => setInviteOpen(true)}
        onRoleChange={(member, role) => {
          void onRoleChange(member, role)
        }}
        onRemove={(member) => {
          void onRemove(member)
        }}
      />

      <InviteMemberDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        onInvited={refreshMembers}
      />
    </div>
  )
}
