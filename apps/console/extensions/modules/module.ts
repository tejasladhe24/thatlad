import { defineExtension } from "@thatlad/framework/extensions"

import ModulesPage from "./components/modules-page"
import ModulesRightSheet from "./components/modules-right-sheet"
import ModulesSidebar from "./components/modules-sidebar"
import ModulesStatus from "./components/modules-status"

export default defineExtension(
  {
    name: "Modules",
    description: "Enable auth, database, deployments on a Project",
    order: 60,
    icon: "SquaresFour",
    activitySection: "primary",
    rightSheet: {
      label: "Module help",
      description: "What each v1 platform module unlocks",
      icon: "SquaresFour",
    },
  },
  (contribute) => {
    contribute("page", ModulesPage)
    contribute("sidebar", ModulesSidebar)
    contribute("right-sheet", ModulesRightSheet)
    contribute("status", ModulesStatus)
    contribute("command", {
      id: "modules.open-help",
      label: "Open module help",
      run: (ctx) => ctx.openRightSheet("modules"),
    })
  }
)
