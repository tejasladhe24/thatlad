/** Docked column for `views["right-sidebar"]` — not the overlay right sheet. */
import type { ReactElement } from "react"

import { useActiveExtension } from "../shell-context"

export function RightSidebarSlot(): ReactElement {
  const active = useActiveExtension()
  const RightSidebar = active?.views["right-sidebar"]

  return (
    <aside
      data-slot="right-sidebar"
      className="flex h-full min-h-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground"
    >
      {RightSidebar && active ? (
        <>
          <div className="border-b border-border px-3 py-2">
            <div className="text-xs font-medium">Details</div>
            <div className="mt-0.5 text-[11px] text-muted-foreground">
              {active.name}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-2">
            <RightSidebar extensionId={active.id} />
          </div>
        </>
      ) : null}
    </aside>
  )
}
