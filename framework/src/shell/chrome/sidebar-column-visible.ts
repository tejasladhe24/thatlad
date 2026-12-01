import type { ShellExtensionEntry } from "../../extensions/types.ts"
import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
} from "../builtins.ts"

export function leftSidebarColumnHasContent(input: {
  activeViewId: string | null
  active: ShellExtensionEntry | null
  hasDashboardSidebar: boolean
}): boolean {
  const { activeViewId, active, hasDashboardSidebar } = input
  if (activeViewId === SHELL_HOME_VIEW) return hasDashboardSidebar
  if (
    activeViewId === SHELL_SETTINGS_VIEW ||
    activeViewId === SHELL_EXTENSIONS_VIEW
  ) {
    return false
  }
  return Boolean(active?.views.sidebar)
}

export function rightSidebarColumnHasContent(input: {
  activeViewId: string | null
  active: ShellExtensionEntry | null
}): boolean {
  const { activeViewId, active } = input
  if (
    activeViewId === SHELL_HOME_VIEW ||
    activeViewId === SHELL_SETTINGS_VIEW ||
    activeViewId === SHELL_EXTENSIONS_VIEW
  ) {
    return false
  }
  return Boolean(active?.views["right-sidebar"])
}
