import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import type { ReactElement } from "react"

import {
  SHELL_EXTENSIONS_VIEW,
  useShellContext,
} from "@thatlad/framework/shell"

export function ConsoleHomeDashboard(): ReactElement {
  const { store, registry } = useShellContext()
  const pages = registry.extensions
    .filter((extension) => extension.views.page)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))

  return (
    <div
      className="flex min-h-full flex-col gap-4 bg-background p-6 text-foreground"
      data-app-dashboard
    >
      <div className="mx-auto flex w-full max-w-screen-lg flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Home</h1>
          <p className="text-sm text-muted-foreground">
            Plane A — manage Organizations, Projects, and modules. Open an
            extension from the activity rail or press ⌘K.
          </p>
        </div>
        <Separator />
        <div className="flex flex-wrap gap-2">
          {pages.map((extension) => (
            <Button
              key={extension.id}
              type="button"
              variant="outline"
              onClick={() => store.setActiveViewId(extension.id)}
            >
              {extension.name}
            </Button>
          ))}
          <Button
            type="button"
            variant="ghost"
            onClick={() => store.setActiveViewId(SHELL_EXTENSIONS_VIEW)}
          >
            Manage extensions
          </Button>
        </div>
      </div>
    </div>
  )
}
