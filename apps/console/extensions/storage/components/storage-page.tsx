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
          Storage directories belong to a Project.
        </p>
      </div>
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyTitle>No storage directories yet</EmptyTitle>
          <EmptyDescription>
            Coming soon — create and browse storage directories here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
