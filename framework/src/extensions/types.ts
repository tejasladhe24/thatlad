import type { ComponentType } from "react"

import type { ExtensionRightSheetMeta } from "./meta-schema"
import type { ExtensionViewName } from "./view-names"

export type { ExtensionViewName } from "./view-names"

export interface ExtensionRecord {
  id: string
  rootDir: string
  /** Contribution entry (`module.ts` / `defineExtension`). */
  modulePath: string
  apiHandlerPath: string | null
}

export interface ExtensionViewProps {
  extensionId: string
}

export type ExtensionViewComponent = ComponentType<ExtensionViewProps>

export interface ShellExtensionEntry {
  id: string
  name: string
  description?: string
  order: number
  icon?: string
  activitySection: "primary" | "secondary"
  rightSheetMeta?: ExtensionRightSheetMeta
  views: Partial<Record<ExtensionViewName, ExtensionViewComponent>>
}

export interface ExtensionRegistry {
  extensions: ShellExtensionEntry[]
}
