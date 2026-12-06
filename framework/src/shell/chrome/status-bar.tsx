import { Link } from "@tanstack/react-router"
import { Badge } from "@workspace/ui/components/badge"
import type { ReactElement } from "react"

import {
  useShellContext,
  useShellState,
  useSortedExtensions,
} from "../shell-context"

export function StatusBar(): ReactElement {
  const { registry } = useShellContext()
  const { activeViewId } = useShellState()
  const pageCount = useSortedExtensions().filter(
    (extension) => extension.views.page
  ).length
  const statusItems = registry.extensions.filter(
    (extension) => extension.views.status
  )

  return (
    <footer
      data-slot="status-bar"
      className="flex h-7 shrink-0 items-center gap-2 border-t border-border bg-sidebar px-2.5 text-[11px] text-muted-foreground"
    >
      <div
        data-slot="status-bar-main"
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        <Badge variant="outline" className="font-mono text-[10px]">
          view:{activeViewId ?? "none"}
        </Badge>
        <span>
          {pageCount} extension{pageCount === 1 ? "" : "s"}
        </span>
        {statusItems.map((extension) => {
          const Status = extension.views.status
          if (!Status) return null
          return <Status key={extension.id} extensionId={extension.id} />
        })}
      </div>
      <div data-slot="status-bar-end" className="flex items-center gap-2">
        <span>⌘K</span>
        <Link
          to="/docs"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          Docs
        </Link>
        <span>thatlad shell</span>
      </div>
    </footer>
  )
}
