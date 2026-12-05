import { defineExtension } from "@thatlad/framework/extensions"

import OrganizationsPage from "./components/organizations-page"
import OrganizationsSidebar from "./components/organizations-sidebar"

export default defineExtension(
  {
    name: "Organizations",
    description: "Invite members and manage roles",
    order: 50,
    icon: "Cube",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", OrganizationsPage)
    contribute("sidebar", OrganizationsSidebar)
  }
)
