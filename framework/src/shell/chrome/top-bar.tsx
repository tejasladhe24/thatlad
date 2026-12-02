import { NoteIcon, SidebarIcon } from "@phosphor-icons/react"
import { Button } from "@workspace/ui/components/button"
import type { ReactElement, ReactNode } from "react"

import {
  useShellContext,
  useShellState,
  useSortedExtensions,
} from "../shell-context"

export function TopBar({
  centerSlot,
  endSlot,
}: {
  centerSlot?: ReactNode
  endSlot?: ReactNode
}): ReactElement {
  const { store, title } = useShellContext()
  const { sidebarOpen, activeRightSheetId } = useShellState()
  const rightSheets = useSortedExtensions().filter(
    (extension) => extension.views["right-sheet"]
  )

  return (
    <header
      data-slot="top-bar"
      className="grid h-10 shrink-0 items-center border-b border-border bg-sidebar px-2 text-sm text-foreground"
      style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
    >
      <div
        data-slot="top-bar-start"
        className="flex min-w-0 items-center justify-start gap-1"
      >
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
        className="flex min-w-0 items-center justify-center gap-1"
      >
        <div className="mr-2 truncate text-sm font-medium tracking-tight">
          {title}
        </div>
        {centerSlot ? (
          <>
            <span
              aria-hidden
              className="shrink-0 text-sm text-muted-foreground"
            >
              &gt;
            </span>
            <div className="min-w-0">{centerSlot}</div>
          </>
        ) : null}
      </div>

      <div
        data-slot="top-bar-end"
        className="flex min-w-0 items-center justify-end gap-1"
      >
        {rightSheets.map((extension) => {
          const label = extension.rightSheetMeta?.label ?? extension.name
          const pressed = activeRightSheetId === extension.id
          return (
            <Button
              key={extension.id}
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground"
              aria-label={label}
              aria-pressed={pressed}
              data-slot="topbar-right-sheet-trigger"
              data-extension-id={extension.id}
              onClick={() => {
                if (pressed) store.closeRightSheet()
                else store.openRightSheet(extension.id)
              }}
            >
              <NoteIcon className="size-4" />
            </Button>
          )
        })}
        {endSlot}
      </div>
    </header>
  )
}
