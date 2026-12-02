import { defineExtension } from "@thatlad/framework/extensions"

import { orgListActions } from "../organizations/contribution-points"
import ProjectsPage from "./components/projects-page"

export default defineExtension(
  {
    name: "Projects",
    description: "Org-scoped Projects overview and create",
    order: 10,
    icon: "Folder",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", ProjectsPage)
    contribute(orgListActions, {
      id: "projects.open-from-orgs",
      label: "Open Projects",
      run: (ctx) => ctx.navigate("projects"),
    })
  }
)
