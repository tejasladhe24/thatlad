import type { ReactElement } from "react"

import { Badge } from "@workspace/ui/components/badge"

import type { GitBranchStatusReport } from "../types"

type GitStatusPanelProps = {
  report: GitBranchStatusReport
}

export function GitStatusPanel({ report }: GitStatusPanelProps): ReactElement {
  const tone =
    report.severity === "ok"
      ? "default"
      : report.severity === "unlinked" || report.severity === "warning"
        ? "secondary"
        : "destructive"

  return (
    <div className="flex flex-col gap-3 border border-border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={tone === "destructive" ? "destructive" : "outline"}>
          {report.severity === "ok"
            ? "In sync"
            : report.severity === "unlinked"
              ? "Not connected"
              : report.severity === "warning"
                ? "Needs attention"
                : "Out of sync"}
        </Badge>
        <p className="text-sm text-muted-foreground">{report.summary}</p>
      </div>
      {report.items.length > 0 ? (
        <ul className="flex flex-col gap-1.5 text-sm">
          {report.items.map((item) => (
            <li
              key={item.environmentId}
              className="flex flex-wrap items-baseline justify-between gap-2"
            >
              <span>
                <span className="font-medium">{item.environmentName}</span>
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  {item.branch}
                </span>
              </span>
              <span
                className={
                  item.ok ? "text-muted-foreground" : "text-destructive"
                }
              >
                {item.message}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
