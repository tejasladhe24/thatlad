import { defineExtension } from "@thatlad/framework/extensions"

import DatabasePage from "./components/database-page"
import DatabaseRightSheet from "./components/database-right-sheet"
import DatabaseSidebar from "./components/database-sidebar"

export default defineExtension(
  {
    name: "Database",
    description: "Register BYO business database connections for a Project",
    order: 40,
    icon: "Database",
    activitySection: "primary",
    rightSheet: {
      label: "Connection help",
      description: "How BYO connection refs stay opaque after save",
      icon: "Database",
    },
  },
  (contribute) => {
    contribute("page", DatabasePage)
    contribute("sidebar", DatabaseSidebar)
    contribute("right-sheet", DatabaseRightSheet)
  }
)
