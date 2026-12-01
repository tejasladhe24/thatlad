import { SidebarIcon } from "@phosphor-icons/react"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import type { ReactElement, ReactNode } from "react"

import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
} from "../builtins"
import {
  useActiveExtension,
  useShellContext,
  useShellState,
} from "../shell-context"

function activeViewLabel(
  activeViewId: string | null,
  extensionName: string | undefined
): string {
  if (activeViewId === SHELL_HOME_VIEW) return "Home"
  if (activeViewId === SHELL_SETTINGS_VIEW) return "Settings"
  if (activeViewId === SHELL_EXTENSIONS_VIEW) return "Extensions"
  return extensionName ?? "No extension"
}

export function TopBar({ endSlot }: { endSlot?: ReactNode }): ReactElement {
  const { store, title } = useShellContext()
  const { sidebarOpen, activeViewId } = useShellState()
  const active = useActiveExtension()

  return (
    <header
      data-slot="top-bar"
      className="flex h-10 shrink-0 items-center gap-2 border-b border-border bg-sidebar px-2 text-sm text-foreground"
    >
      <div data-slot="top-bar-start" className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground"
          aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
          aria-pressed={sidebarOpen}
          data-slot="topbar-sidebar-toggle"
          onClick={() => store.toggleSidebar()}
        >
          <SidebarIcon className="size-4" />
        </Button>
      </div>

      <div
        data-slot="top-bar-center"
        className="flex min-w-0 flex-1 items-center justify-center gap-2"
      >
        <div className="truncate text-sm font-medium tracking-tight">
          {title}
        </div>
        <Separator orientation="vertical" className="h-4" />
        <div className="truncate text-xs text-muted-foreground">
          {activeViewLabel(activeViewId, active?.name)}
        </div>
      </div>

      <div data-slot="top-bar-end" className="flex items-center gap-1">
        {endSlot}
      </div>
    </header>
  )
}
