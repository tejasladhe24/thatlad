import { defineExtension } from "@thatlad/framework/extensions"

import OrganizationsPage from "./components/organizations-page"
import OrganizationsSidebar from "./components/organizations-sidebar"

export default defineExtension(
  {
    name: "Organizations",
    description: "Create and browse console Organizations",
    order: 10,
    icon: "Cube",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", OrganizationsPage)
    contribute("sidebar", OrganizationsSidebar)
  }
)
