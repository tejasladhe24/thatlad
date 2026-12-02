/**
 * Client-safe extension API. Do not re-export `ExtensionScanner` here —
 * it uses `node:fs` and must stay in the Vite plugin / Node tooling only.
 */
export {
  defineExtension,
  type ContributeFn,
  type ExtensionModule,
} from "./define-extension"
export {
  defineContributionPoint,
  isContributionPoint,
  mergeContributionMaps,
  type ContributionPoint,
} from "./contribution-point"
export { EXTENSION_VIEW_NAMES, type ExtensionViewName } from "./view-names"
export type {
  ExtensionModuleMeta,
  ExtensionModuleMetaInput,
  ExtensionRightSheetMeta,
} from "./meta-schema"
export type {
  CommandRunContext,
  ExtensionCommand,
  ExtensionRecord,
  ExtensionRegistry,
  ExtensionViewComponent,
  ExtensionViewProps,
  ShellExtensionEntry,
} from "./types"
export {
  VIRTUAL_REGISTRY_ID,
  RESOLVED_VIRTUAL_REGISTRY_ID,
  DEFAULT_EXTENSIONS_DIR,
} from "./constants"
