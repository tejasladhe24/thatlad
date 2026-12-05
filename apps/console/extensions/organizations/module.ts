import { defineExtension } from "@thatlad/framework/extensions"

import OrganizationsPage from "./components/organizations-page"
import OrganizationsSidebar from "./components/organizations-sidebar"

export default defineExtension(
  {
    name: "Organizations",
    description: "Manage members and permission groups",
    order: 80,
    icon: "Cube",
    activitySection: "secondary",
  },
  (contribute) => {
    contribute("page", OrganizationsPage)
    contribute("sidebar", OrganizationsSidebar)
  }
)
