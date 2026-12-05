import { useNavigate, useParams } from "@tanstack/react-router"
import { useEffect, type ReactElement } from "react"

import {
  ORGANIZATION_BASE_PATH,
  organizationMembersPath,
} from "../utils/organization-paths"
import { MembersView } from "./members-view"
import { PermissionGroupEditorView } from "./permission-group-editor-view"
import { PermissionGroupsView } from "./permission-groups-view"

export default function OrganizationsPage(): ReactElement {
  const navigate = useNavigate()
  const { section, entry } = useParams({ strict: false })

  useEffect(() => {
    const path = window.location.pathname.replace(/\/+$/, "") || "/"
    if (path === ORGANIZATION_BASE_PATH) {
      void navigate({ href: organizationMembersPath, replace: true })
    }
  }, [navigate])

  if (section === "permission-groups" && entry) {
    return <PermissionGroupEditorView groupId={entry} />
  }

  if (section === "permission-groups") {
    return <PermissionGroupsView />
  }

  return <MembersView />
}
