import { cn } from "@workspace/ui/lib/utils"
import type { ReactElement } from "react"

import { useShellState, useSortedExtensions } from "../shell-context"

/** Main extension page slot — all pages stay mounted; inactive are parked hidden. */
export function MainCanvas(): ReactElement {
  const { activeViewId } = useShellState()
  const pages = useSortedExtensions().filter(
    (extension) => extension.views.page
  )

  return (
    <section
      data-slot="main"
      aria-label="Main canvas"
      className="relative h-full min-h-0 w-full overflow-hidden bg-background"
    >
      {pages.length === 0 ? (
        <div className="p-6 text-sm text-muted-foreground">
          Select an extension with a page contribution, or register one via{" "}
          <code className="text-foreground">
            contribute(&quot;page&quot;, …)
          </code>{" "}
          in <code className="text-foreground">module.ts</code>.
        </div>
      ) : (
        pages.map((extension) => {
          const Page = extension.views.page
          if (!Page) return null
          const active = activeViewId === extension.id
          return (
            <div
              key={extension.id}
              className={cn("h-full w-full overflow-auto", !active && "hidden")}
              hidden={!active}
              aria-hidden={!active}
              data-active={active ? "true" : "false"}
            >
              <div className="mx-auto flex h-full min-h-0 w-full max-w-screen-lg flex-col">
                <Page extensionId={extension.id} />
              </div>
            </div>
          )
        })
      )}
    </section>
  )
}
