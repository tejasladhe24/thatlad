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
import type { ExtensionCommand, ExtensionViewComponent } from "./types"
import type { ExtensionViewName } from "./view-names"

export type ContributeFn = {
  (kind: "command", command: ExtensionCommand): void
  (kind: ExtensionViewName, component: ExtensionViewComponent): void
}

export interface ExtensionModule {
  meta: ExtensionModuleMeta
  views: Partial<Record<ExtensionViewName, ExtensionViewComponent>>
  commands: ExtensionCommand[]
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

  function contribute(
    kind: ExtensionViewName | "command",
    payload: ExtensionViewComponent | ExtensionCommand
  ): void {
    if (kind === "command") {
      commands.push(payload as ExtensionCommand)
      return
    }
    views[kind] = payload as ExtensionViewComponent
  }

  register(contribute)
  return { meta, views, commands }
}
