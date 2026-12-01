import type { ComponentType, ReactElement } from "react"

import type { ExtensionRegistry } from "../extensions/types"
import type { IShellStore } from "./ports"
import { AppRouter } from "./routing/app-router"

/** @deprecated Prefer AppRouter — kept for existing imports. */
export interface ShellAppProps {
  registry: ExtensionRegistry
  title?: string
  store?: IShellStore
  dashboard?: ComponentType
  dashboardSidebar?: ComponentType
}

/** @deprecated Prefer AppRouter */
export function ShellApp(props: ShellAppProps): ReactElement {
  return <AppRouter {...props} />
}
