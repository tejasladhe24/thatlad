export {
  defineExtension,
  type ContributeFn,
  type ExtensionModule,
} from "./define-extension"
export { ExtensionScanner } from "./scan-extensions"
export { EXTENSION_VIEW_NAMES, type ExtensionViewName } from "./view-names"
export type {
  ExtensionModuleMeta,
  ExtensionModuleMetaInput,
  ExtensionRightSheetMeta,
} from "./meta-schema"
export type {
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
