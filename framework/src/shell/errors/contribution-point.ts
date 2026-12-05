import { defineContributionPoint } from "../../extensions/contribution-point"

/**
 * Modules publish `code →` product message maps for API failures.
 * Codes stay namespaced (`AUTH_*`, `VAULT_*`, …). Later contributions win on clash.
 */
export const errorMessages = defineContributionPoint<Record<string, string>>(
  "shell.error-messages"
)
