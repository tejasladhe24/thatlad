import { defineExtension } from "@thatlad/framework/extensions"
import { errorMessages } from "@thatlad/framework/shell"

import VaultPage from "./components/vault-page"
import { vaultErrorMessages } from "./error-messages"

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
    contribute(errorMessages, vaultErrorMessages)
  }
)
