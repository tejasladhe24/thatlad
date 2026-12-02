import type { ReactElement } from "react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

export default function DeploymentsPage(): ReactElement {
  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight">Deployments</h1>
        <p className="text-sm text-muted-foreground">
          Project deploy history will appear here after the build adapter lands.
        </p>
      </div>
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyTitle>No deployments yet</EmptyTitle>
          <EmptyDescription>
            This is a Phase 3 rail stub. Lists and status land in ticket 21 —
            nothing here implies a live cloud deploy.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
