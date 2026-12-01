import { StrictMode, type ComponentType, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"

import type { ExtensionRegistry } from "../extensions/types"
import type { IShellStore } from "./ports"
import { AppRouter } from "./routing/app-router"

export interface MountShellOptions {
  registry: ExtensionRegistry
  title?: string
  store?: IShellStore
  dashboard?: ComponentType
  dashboardSidebar?: ComponentType
  initialPathname?: string
}

let root: Root | null = null

export function mountShell(
  element: HTMLElement,
  options: MountShellOptions
): Root {
  if (!root) {
    root = createRoot(element)
  }

  const tree: ReactElement = (
    <StrictMode>
      <AppRouter
        registry={options.registry}
        title={options.title}
        store={options.store}
        dashboard={options.dashboard}
        dashboardSidebar={options.dashboardSidebar}
        initialPathname={options.initialPathname}
      />
    </StrictMode>
  )

  root.render(tree)
  return root
}
