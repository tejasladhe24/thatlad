import { defineExtension } from "@thatlad/framework/extensions"

import DeploymentsPage from "./components/deployments-page"

export default defineExtension(
  {
    name: "Deployments",
    description: "Browse Project deployments across Organizations",
    order: 20,
    icon: "Rocket",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", DeploymentsPage)
  }
)
