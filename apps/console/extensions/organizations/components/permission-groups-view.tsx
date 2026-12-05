import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState, type ReactElement } from "react"

import {
  usePlatformClient,
  type PermissionGroup,
} from "@thatlad/framework/client"

import { PERMISSION_WILDCARD } from "@thatlad/config"

import { useConsoleHost } from "@/host"
import { toastAuthError } from "@/lib/auth-errors"
import { usePermissions } from "@/permissions/can"

import { organizationPermissionGroupPath } from "../utils/organization-paths"
import { CreatePermissionGroupDialog } from "./create-permission-group-dialog"
import { PermissionGroupsTable } from "./permission-groups-table"

export function PermissionGroupsView(): ReactElement {
  const navigate = useNavigate()
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()
  const { permissions } = usePermissions()
  const canManage = permissions?.includes(PERMISSION_WILDCARD) ?? false
  const [groups, setGroups] = useState<PermissionGroup[]>([])
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const refresh = useCallback(async () => {
    const result = await platform.listPermissionGroups(organizationId)
    setGroups(result.items)
  }, [organizationId, platform])

  useEffect(() => {
    void refresh().catch((err: unknown) => {
      toastAuthError(err, "Failed to load permission groups")
    })
  }, [refresh])

  async function onDelete(group: PermissionGroup): Promise<void> {
    if (!window.confirm(`Delete permission group “${group.name}”?`)) return
    setBusyGroupId(group.id)
    try {
      await platform.deletePermissionGroup(organizationId, group.id)
      await refresh()
    } catch (err) {
      toastAuthError(err, "Failed to delete group")
    } finally {
      setBusyGroupId(null)
    }
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Permission groups
        </h1>
        <p className="text-sm text-muted-foreground">
          Bundle catalog permissions and assign them to members.
        </p>
      </div>

      <PermissionGroupsTable
        items={groups}
        canManage={canManage}
        busyGroupId={busyGroupId}
        onCreate={() => setCreateOpen(true)}
        onEdit={(group) => {
          void navigate({
            href: organizationPermissionGroupPath(group.id),
          })
        }}
        onDelete={(group) => {
          void onDelete(group)
        }}
      />

      <CreatePermissionGroupDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  )
}
