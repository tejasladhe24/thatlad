import { defineExtension } from "@thatlad/framework/extensions"

import ProjectsPage from "./components/projects-page"
import ProjectsSidebar from "./components/projects-sidebar"

export default defineExtension(
  {
    name: "Projects",
    description: "Create Projects under an Organization",
    order: 20,
    icon: "Folder",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", ProjectsPage)
    contribute("sidebar", ProjectsSidebar)
  }
)
