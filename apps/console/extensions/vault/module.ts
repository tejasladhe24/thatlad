import { defineExtension } from "@thatlad/framework/extensions"

import VaultPage from "./components/vault-page"

export default defineExtension(
  {
    name: "Vault",
    description: "Store and manage secrets for your Projects",
    order: 30,
    icon: "Lock",
    activitySection: "primary",
  },
  (contribute) => {
    contribute("page", VaultPage)
  }
)
