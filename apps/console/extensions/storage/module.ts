import { defineExtension } from "@thatlad/framework/extensions"

import StoragePage from "./components/storage-page"

export default defineExtension(
  {
    name: "Storage",
    description: "Object storage for Projects",
    order: 40,
    icon: "HardDrives",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", StoragePage)
  }
)
