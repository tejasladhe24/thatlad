/** UI contribution view kinds (maps to `ui/<view>.tsx`). */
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

export const EXTENSION_VIEW_FILE_STEMS: Record<ExtensionViewName, string> = {
  page: "page",
  sidebar: "sidebar",
  "right-sidebar": "right-sidebar",
  "right-sheet": "right-sheet",
  settings: "settings",
  topbar: "topbar",
  status: "status",
}
