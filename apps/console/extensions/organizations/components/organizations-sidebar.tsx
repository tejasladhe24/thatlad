import type { ReactElement } from "react"

export default function OrganizationsSidebar(_props: {
  extensionId: string
}): ReactElement {
  return (
    <div className="flex flex-col gap-2 px-1">
      <p className="text-[11px] text-muted-foreground">
        Team admin for the active Organization — Members and OrgRoles. Switch
        Organizations from the top bar.
      </p>
    </div>
  )
}
