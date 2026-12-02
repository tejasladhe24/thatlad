import type { ReactElement } from "react"

import { useSortedExtensions } from "../shell-context"

export function SettingsView(): ReactElement {
  const settingsExtensions = useSortedExtensions().filter(
    (extension) => extension.views.settings
  )

  return (
    <div
      data-slot="settings-view"
      className="h-full min-h-0 w-full overflow-auto bg-background"
    >
      <div className="mx-auto flex h-full min-h-0 w-full max-w-screen-md flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Shell and extension settings contributions.
          </p>
        </div>

        {settingsExtensions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No extension has contributed settings yet. Register one with{" "}
            <code className="text-foreground">
              contribute(&quot;settings&quot;, …)
            </code>{" "}
            in <code className="text-foreground">module.ts</code>.
          </p>
        ) : (
          <ul className="flex flex-col gap-6">
            {settingsExtensions.map((extension) => {
              const Settings = extension.views.settings
              if (!Settings) return null
              return (
                <li key={extension.id} className="flex flex-col gap-2">
                  <h2 className="text-sm font-semibold tracking-tight">
                    {extension.name}
                  </h2>
                  <Settings extensionId={extension.id} />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
