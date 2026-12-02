import { defineExtension } from "@thatlad/framework/extensions"

import { orgListActions } from "../organizations/contribution-points"
import ProjectsPage from "./components/projects-page"
import ProjectsSidebar from "./components/projects-sidebar"

export default defineExtension(
  {
    name: "Projects",
    description: "Create Projects under an Organization",
    order: 10,
    icon: "Folder",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", ProjectsPage)
    contribute("sidebar", ProjectsSidebar)
    contribute(orgListActions, {
      id: "projects.open-from-orgs",
      label: "Open Projects",
      run: (ctx) => ctx.navigate("projects"),
    })
  }
)
