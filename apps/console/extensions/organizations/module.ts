import { defineExtension } from "@thatlad/framework/extensions"

import OrganizationsPage from "./components/organizations-page"
import OrganizationsSidebar from "./components/organizations-sidebar"

export default defineExtension(
  {
    id: "organization",
    name: "Organization",
    description: "Manage members and permission groups",
    order: 80,
    icon: "Buildings",
    activitySection: "secondary",
  },
  (contribute) => {
    contribute("page", OrganizationsPage)
    contribute("sidebar", OrganizationsSidebar)
  }
)
