import type { ReactElement } from "react"

import { useOrganizationsView } from "../hooks/view-store"
import { MembersView } from "./members-view"
import { PermissionGroupEditorView } from "./permission-group-editor-view"
import { PermissionGroupsView } from "./permission-groups-view"

export default function OrganizationsPage(): ReactElement {
  const { view, editingGroupId } = useOrganizationsView()

  if (view === "permission-group-editor" && editingGroupId) {
    return <PermissionGroupEditorView groupId={editingGroupId} />
  }

  if (view === "permission-groups") {
    return <PermissionGroupsView />
  }

  return <MembersView />
}
