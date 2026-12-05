import { defineExtension } from "@thatlad/framework/extensions"
import { errorMessages } from "@thatlad/framework/shell"

import EnvironmentsPage from "./components/environments-page"
import { environmentErrorMessages } from "./error-messages"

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
    contribute(errorMessages, environmentErrorMessages)
  }
)
