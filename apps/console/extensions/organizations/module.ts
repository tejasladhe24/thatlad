import { defineExtension } from "@thatlad/framework/extensions"
import { errorMessages } from "@thatlad/framework/shell"

import OrganizationsPage from "./components/organizations-page"
import OrganizationsSidebar from "./components/organizations-sidebar"
import { authErrorMessages } from "./error-messages"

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
    contribute(errorMessages, authErrorMessages)
  }
)
