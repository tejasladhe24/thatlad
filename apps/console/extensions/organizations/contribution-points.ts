/**
 * Feature-defined contribution points owned by Organizations.
 *
 * Other in-app extensions import these tokens and register via
 * `contribute(point, item)`. Host UI reads with `useContributions(point)`.
 */
import {
  defineContributionPoint,
  type ExtensionCommand,
} from "@thatlad/framework/extensions"

/** Toolbar actions rendered on the Organizations list header. */
export type OrgListAction = ExtensionCommand

export const orgListActions = defineContributionPoint<OrgListAction>(
  "organizations.list-actions"
)
