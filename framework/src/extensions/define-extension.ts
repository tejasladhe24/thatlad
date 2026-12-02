/**
 * Explicit contribution entry for in-app extension folders.
 * Extensions live under the app (`extensions/<id>/`) — thatlad is not a
 * publishable extension marketplace or package registry.
 */
import {
  extensionModuleMetaSchema,
  type ExtensionModuleMeta,
  type ExtensionModuleMetaInput,
} from "./meta-schema"
import type { ExtensionViewComponent } from "./types"
import type { ExtensionViewName } from "./view-names"

export type ContributeFn = (
  kind: ExtensionViewName,
  component: ExtensionViewComponent
) => void

export interface ExtensionModule {
  meta: ExtensionModuleMeta
  views: Partial<Record<ExtensionViewName, ExtensionViewComponent>>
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

  const contribute: ContributeFn = (kind, component) => {
    views[kind] = component
  }

  register(contribute)
  return { meta, views }
}
