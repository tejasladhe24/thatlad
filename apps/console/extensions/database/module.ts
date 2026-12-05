import { defineExtension } from "@thatlad/framework/extensions"
import { errorMessages } from "@thatlad/framework/shell"

import DatabasePage from "./components/database-page"
import DatabaseRightSheet from "./components/database-right-sheet"
import DatabaseSidebar from "./components/database-sidebar"
import { databaseErrorMessages } from "./error-messages"

export default defineExtension(
  {
    name: "Database",
    description: "Connect a Postgres database to a Project",
    order: 70,
    icon: "Database",
    activitySection: "primary",
    rightSheet: {
      label: "Connection help",
      description: "How database connections work",
      icon: "Database",
    },
  },
  (contribute) => {
    contribute("page", DatabasePage)
    contribute("sidebar", DatabaseSidebar)
    contribute("right-sheet", DatabaseRightSheet)
    contribute(errorMessages, databaseErrorMessages)
  }
)
