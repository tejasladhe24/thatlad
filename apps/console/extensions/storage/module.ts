import { defineExtension } from "@thatlad/framework/extensions"

import StoragePage from "./components/storage-page"
import StorageSidebar from "./components/storage-sidebar"

export default defineExtension(
  {
    name: "Storage",
    description: "Browse Project-connectable storage directories",
    order: 40,
    icon: "HardDrives",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", StoragePage)
    contribute("sidebar", StorageSidebar)
  }
)
