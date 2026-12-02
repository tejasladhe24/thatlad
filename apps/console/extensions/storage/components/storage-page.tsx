import type { ReactElement } from "react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

export default function StoragePage(): ReactElement {
  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight">Storage</h1>
        <p className="text-sm text-muted-foreground">
          Storage directories connect to Projects — not a Workspace synonym.
        </p>
      </div>
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyTitle>No storage directories yet</EmptyTitle>
          <EmptyDescription>
            Phase 3 rail stub. Directory table and create flow land in ticket 23
            — this does not claim a live object store backend.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
