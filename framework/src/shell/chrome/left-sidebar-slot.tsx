import type { ComponentType, ReactElement } from "react"

import { SHELL_HOME_VIEW } from "../builtins.ts"
import {
  useActiveExtension,
  useShellState,
} from "../shell-context.tsx"

export type LeftSidebarSlotProps = {
  dashboardSidebar?: ComponentType
}

export function LeftSidebarSlot({
  dashboardSidebar: DashboardSidebar,
}: LeftSidebarSlotProps): ReactElement {
  const { activeViewId } = useShellState()
  const active = useActiveExtension()

  const isHome = activeViewId === SHELL_HOME_VIEW
  const ExtensionSidebar = active?.views.sidebar

  let body: ReactElement | null = null
  let title = "Sidebar"
  let description: string | undefined

  if (isHome && DashboardSidebar) {
    title = "Home"
    body = <DashboardSidebar />
  } else if (!isHome && ExtensionSidebar && active) {
    title = active.name
    description = active.description
    body = <ExtensionSidebar extensionId={active.id} />
  }

  return (
    <aside
      data-slot="sidebar"
      className="flex h-full min-h-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground"
    >
      {body ? (
        <>
          <div className="border-b border-border px-3 py-2">
            <div className="text-xs font-medium">{title}</div>
            {description ? (
              <div className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                {description}
              </div>
            ) : null}
          </div>
          <div className="min-h-0 flex-1 overflow-auto">{body}</div>
        </>
      ) : null}
    </aside>
  )
}
