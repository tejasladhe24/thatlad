import { defineExtension } from "@thatlad/framework/extensions"

import EnvironmentsPage from "./components/environments-page"

export default defineExtension(
  {
    name: "Environments",
    description: "Map Project environments to git branches",
    order: 25,
    icon: "GitBranch",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", EnvironmentsPage)
  }
)
