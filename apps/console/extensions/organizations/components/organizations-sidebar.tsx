import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"

import { setOrganizationsView, useOrganizationsView } from "../hooks/view-store"

export default function OrganizationsSidebar(_props: { extensionId: string }) {
  const view = useOrganizationsView()

  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-[11px] text-muted-foreground">
        Plane A — Organizations are client boundaries on the console.
      </p>
      <Separator />
      <Button
        variant="ghost"
        size="sm"
        className="justify-start"
        aria-pressed={view === "all"}
        data-active={view === "all" ? "true" : undefined}
        onClick={() => setOrganizationsView("all")}
      >
        All organizations
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="justify-start"
        aria-pressed={view === "members"}
        data-active={view === "members" ? "true" : undefined}
        onClick={() => setOrganizationsView("members")}
      >
        Members
      </Button>
    </div>
  )
}
