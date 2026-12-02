/**
 * UI contribution view kinds for shell chrome hosts.
 * Register via `defineExtension` / `contribute(kind, …)` in `module.ts`.
 */
export const EXTENSION_VIEW_NAMES = [
  "page",
  "sidebar",
  "right-sidebar",
  "right-sheet",
  "settings",
  "topbar",
  "status",
] as const

export type ExtensionViewName = (typeof EXTENSION_VIEW_NAMES)[number]
