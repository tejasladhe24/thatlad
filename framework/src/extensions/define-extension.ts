/**
 * Explicit contribution entry for in-app extension folders.
 * Extensions live under the app (`extensions/<id>/`) — thatlad is not a
 * publishable extension marketplace or package registry.
 */
import {
  isContributionPoint,
  type ContributionPoint,
} from "./contribution-point"
import {
  extensionModuleMetaSchema,
  type ExtensionModuleMeta,
  type ExtensionModuleMetaInput,
} from "./meta-schema"
import type { ExtensionCommand, ExtensionViewComponent } from "./types"
import type { ExtensionViewName } from "./view-names"

export type ContributeFn = {
  (kind: "command", command: ExtensionCommand): void
  (kind: ExtensionViewName, component: ExtensionViewComponent): void
  <T>(point: ContributionPoint<T>, item: T): void
}

export interface ExtensionModule {
  meta: ExtensionModuleMeta
  views: Partial<Record<ExtensionViewName, ExtensionViewComponent>>
  commands: ExtensionCommand[]
  /** Feature-defined points: point id → items registered by this module. */
  contributions: Record<string, unknown[]>
}

/**
 * Builds an extension module: chrome identity + registered contributions.
 * Default-export the result from `module.ts` at the extension root.
 */
export function defineExtension(
  metaInput: ExtensionModuleMetaInput,
  register: (contribute: ContributeFn) => void
): ExtensionModule {
  const meta = extensionModuleMetaSchema.parse(metaInput)
  const views: Partial<Record<ExtensionViewName, ExtensionViewComponent>> = {}
  const commands: ExtensionCommand[] = []
  const contributions: Record<string, unknown[]> = {}

  function contribute(
    kindOrPoint: ExtensionViewName | "command" | ContributionPoint<unknown>,
    payload: ExtensionViewComponent | ExtensionCommand | unknown
  ): void {
    if (isContributionPoint(kindOrPoint)) {
      const bucket = contributions[kindOrPoint.id] ?? []
      bucket.push(payload)
      contributions[kindOrPoint.id] = bucket
      return
    }
    if (kindOrPoint === "command") {
      commands.push(payload as ExtensionCommand)
      return
    }
    views[kindOrPoint] = payload as ExtensionViewComponent
  }

  register(contribute)
  return { meta, views, commands, contributions }
}
