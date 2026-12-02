import { useOrganizationsView } from "../hooks/view-store"
import { MembersView } from "./members-view"
import { OrganizationsList } from "./organizations-list"

export default function OrganizationsPage() {
  const view = useOrganizationsView()

  if (view === "members") {
    return <MembersView />
  }

  return <OrganizationsList />
}
