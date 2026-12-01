import { Badge } from "@workspace/ui/components/badge"
import type { ReactElement } from "react"

import { EXTENSION_VIEW_NAMES } from "../../extensions/view-names.ts"
import { useSortedExtensions } from "../shell-context.tsx"

export function ExtensionManagerView(): ReactElement {
  const extensions = useSortedExtensions()

  return (
    <div
      data-slot="extensions-view-host"
      className="h-full min-h-0 w-full overflow-auto bg-background"
    >
      <div className="mx-auto flex h-full min-h-0 w-full max-w-screen-md flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Extensions</h1>
          <p className="text-sm text-muted-foreground">
            Installed extension registry (read-only). Enable/disable comes
            later.
          </p>
        </div>

        {extensions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No extensions registered.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {extensions.map((extension) => {
              const views = EXTENSION_VIEW_NAMES.filter(
                (name) => extension.views[name]
              )
              return (
                <li
                  key={extension.id}
                  className="flex flex-col gap-2 border border-border p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium">{extension.name}</div>
                      <div className="font-mono text-xs text-muted-foreground">
                        {extension.id}
                      </div>
                    </div>
                    <Badge variant="outline">{extension.activitySection}</Badge>
                  </div>
                  {extension.description ? (
                    <p className="text-xs text-muted-foreground">
                      {extension.description}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-1">
                    {views.map((view) => (
                      <Badge
                        key={view}
                        variant="secondary"
                        className="font-mono text-[10px]"
                      >
                        {view}
                      </Badge>
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
