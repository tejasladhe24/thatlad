import { MembersView } from "./members-view"
import { OrganizationsList } from "./organizations-list"
import { useOrganizationsView } from "./view-store"

export default function OrganizationsPage() {
  const view = useOrganizationsView()

  if (view === "members") {
    return <MembersView />
  }

  return <OrganizationsList />
}
