import { defineExtension } from "@thatlad/framework/extensions"

import VaultPage from "./components/vault-page"
import VaultSidebar from "./components/vault-sidebar"

export default defineExtension(
  {
    name: "Vault",
    description: "Manage opaque secret and config handles for Projects",
    order: 30,
    icon: "Lock",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", VaultPage)
    contribute("sidebar", VaultSidebar)
  }
)
