import type { ReactElement } from "react"

export default function DeploymentsSidebar(_props: {
  extensionId: string
}): ReactElement {
  return (
    <div className="flex flex-col gap-2 px-1">
      <p className="text-[11px] text-muted-foreground">
        Deployments are Project-scoped (Plane A). Full list UI ships in ticket
        21.
      </p>
    </div>
  )
}
