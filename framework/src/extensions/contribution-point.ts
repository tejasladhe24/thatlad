/**
 * Feature-defined contribution points: an in-app extension declares a named
 * multi-contributor list; other extensions append items; the host reads them.
 *
 * @example
 * // Host feature (organizations/contribution-points.ts)
 * export const orgListActions = defineContributionPoint<ExtensionCommand>(
 *   "organizations.list-actions"
 * )
 *
 * // Contributor (projects/module.ts)
 * contribute(orgListActions, {
 *   id: "projects.open-from-orgs",
 *   label: "Open Projects",
 *   run: (ctx) => ctx.navigate("projects"),
 * })
 *
 * // Host UI
 * const actions = useContributions(orgListActions)
 */

/** Branded token for a typed, named contribution list. */
export interface ContributionPoint<T> {
  readonly id: string
  /** Phantom type carrier — never set at runtime. */
  readonly __item?: T
}

/**
 * Declares a contribution point other in-app extensions can plug into.
 * Pass the returned token to `contribute(point, item)` and `useContributions`.
 */
export function defineContributionPoint<T>(id: string): ContributionPoint<T> {
  if (!id.trim()) {
    throw new Error("defineContributionPoint requires a non-empty id")
  }
  return { id }
}

/** Runtime check used by `defineExtension` contribute overloads. */
export function isContributionPoint(
  value: unknown
): value is ContributionPoint<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof (value as { id: unknown }).id === "string"
  )
}

/** Concatenate per-module contribution maps (stable module order). */
export function mergeContributionMaps(
  maps: Array<Record<string, unknown[]> | undefined>
): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = {}
  for (const map of maps) {
    if (!map) continue
    for (const [key, items] of Object.entries(map)) {
      if (!items?.length) continue
      const existing = out[key]
      out[key] = existing ? existing.concat(items) : items.slice()
    }
  }
  return out
}
