import type { ComponentType } from "react"

import type { ExtensionRightSheetMeta } from "./meta-schema"
import type { ExtensionViewName } from "./view-names"

export type { ExtensionViewName } from "./view-names"

export interface ExtensionRecord {
  id: string
  rootDir: string
  /** Contribution entry (`module.ts` / `defineExtension`). */
  modulePath: string
}

export interface ExtensionViewProps {
  extensionId: string
}

export type ExtensionViewComponent = ComponentType<ExtensionViewProps>

/** Host capabilities passed to command handlers when they run. */
export interface CommandRunContext {
  navigate: (viewId: string) => void
  openRightSheet: (extensionId: string) => void
}

/** Behavior contribution: palette / menus collect these from extensions. */
export interface ExtensionCommand {
  id: string
  label: string
  run: (ctx: CommandRunContext) => void | Promise<void>
}

export interface ShellExtensionEntry {
  id: string
  name: string
  description?: string
  order: number
  icon?: string
  activitySection: "primary" | "secondary"
  rightSheetMeta?: ExtensionRightSheetMeta
  views: Partial<Record<ExtensionViewName, ExtensionViewComponent>>
  commands: ExtensionCommand[]
}

export interface ExtensionRegistry {
  extensions: ShellExtensionEntry[]
  /**
   * Aggregated feature-defined contribution points (point id → items).
   * Built by merging each extension module's `contributions` map.
   */
  contributions: Record<string, unknown[]>
}
