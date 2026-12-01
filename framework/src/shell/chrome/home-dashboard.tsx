import type { ComponentType, ReactElement } from "react"

export type HomeDashboardProps = {
  dashboard?: ComponentType
}

export function HomeDashboard({
  dashboard: Dashboard,
}: HomeDashboardProps): ReactElement {
  if (Dashboard) {
    return (
      <div data-slot="home-dashboard" className="h-full min-h-0 overflow-auto">
        <Dashboard />
      </div>
    )
  }

  return (
    <div
      data-slot="home-dashboard"
      className="flex min-h-full flex-col gap-4 bg-background p-6 text-foreground"
    >
      <div className="mx-auto flex w-full max-w-screen-lg flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Home</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Pass a <code className="text-foreground">dashboard</code> component to{" "}
          <code className="text-foreground">ShellRoot</code>, or open an
          extension from the activity rail / command palette (⌘K).
        </p>
      </div>
    </div>
  )
}
