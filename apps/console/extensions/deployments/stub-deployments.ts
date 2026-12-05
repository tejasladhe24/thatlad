import type { DeploymentListItem } from "./types"

/**
 * Demo/stub boundary for Deployments UI.
 *
 * `@thatlad/deployments` `listDeployments` is not implemented, and the
 * gateway only exposes a stub `release` that fails. Until a safe list
 * endpoint exists, the console reads from this function only.
 *
 * Returns an empty list on purpose (ticket 21: empty-first). Do not add
 * fake “running” / production URLs that imply a cloud deploy happened.
 */
export function listStubDeployments(
  _organizationId: string
): DeploymentListItem[] {
  return []
}
