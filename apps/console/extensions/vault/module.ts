import { defineExtension } from "@thatlad/framework/extensions"

import VaultPage from "./components/vault-page"

export default defineExtension(
  {
    name: "Vault",
    description: "Manage opaque secret handles for Projects",
    order: 30,
    icon: "Lock",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", VaultPage)
  }
)
