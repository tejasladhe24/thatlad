import type { ReactElement } from "react"

import type { Project } from "@thatlad/framework/client"
import { Badge } from "@workspace/ui/components/badge"
import { Card, CardContent } from "@workspace/ui/components/card"

type ProjectCardProps = {
  project: Project
  layout: "grid" | "list"
}

function formatCreatedAt(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "Unknown date"
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function ProjectCard({
  project,
  layout,
}: ProjectCardProps): ReactElement {
  return (
    <Card size="sm" className="h-full">
      <CardContent
        className={
          layout === "grid"
            ? "flex h-full flex-col gap-3 py-3"
            : "flex flex-row items-center gap-3 py-3"
        }
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="truncate text-sm font-medium">{project.name}</div>
          <div className="truncate font-mono text-xs text-muted-foreground">
            /{project.slug}
          </div>
          <p className="text-xs text-muted-foreground">
            No deployments yet · Created {formatCreatedAt(project.createdAt)}
          </p>
        </div>
        <div
          className={
            layout === "list"
              ? "flex flex-wrap justify-end gap-1"
              : "flex flex-wrap gap-1"
          }
        >
          {project.modules.length === 0 ? (
            <span className="text-xs text-muted-foreground">No modules</span>
          ) : (
            project.modules.map((moduleId) => (
              <Badge key={moduleId} variant="secondary">
                {moduleId}
              </Badge>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
