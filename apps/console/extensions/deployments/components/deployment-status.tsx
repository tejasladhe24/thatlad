import type { ReactElement } from "react"

import type { DeploymentListStatus } from "../types"

const STATUS_LABEL: Record<DeploymentListStatus, string> = {
  ready: "Ready",
  error: "Error",
  building: "Building",
  queued: "Queued",
  canceled: "Canceled",
}

const STATUS_DOT: Record<DeploymentListStatus, string> = {
  ready: "bg-emerald-500",
  error: "bg-destructive",
  building: "bg-amber-500",
  queued: "bg-muted-foreground/50",
  canceled: "bg-muted-foreground",
}

export function DeploymentStatus({
  status,
}: {
  status: DeploymentListStatus
}): ReactElement {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <span
        aria-hidden
        className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT[status]}`}
      />
      {STATUS_LABEL[status]}
    </span>
  )
}
