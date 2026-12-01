import type { ComponentType } from "react"

import type {
  ExtensionMeta,
  ExtensionRightSheetMeta,
} from "./meta-schema.ts"
import type { ExtensionViewName } from "./view-names.ts"

export type { ExtensionViewName } from "./view-names.ts"

export interface ExtensionRecord {
  id: string
  rootDir: string
  meta: ExtensionMeta
  viewPaths: Partial<Record<ExtensionViewName, string>>
  apiHandlerPath: string | null
}

export interface ExtensionViewProps {
  extensionId: string
}

export type ExtensionViewComponent = ComponentType<ExtensionViewProps>

/** @deprecated Prefer ExtensionViewComponent — kept for older imports. */
export type ExtensionPageComponent = ExtensionViewComponent
export type ExtensionPageProps = ExtensionViewProps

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
