import type { ReactElement } from "react"

import { cn } from "@workspace/ui/lib/utils"

import { setOrganizationsView, useOrganizationsView } from "../hooks/view-store"

const NAV_ITEMS = [
  { id: "members" as const, label: "Members" },
  { id: "permission-groups" as const, label: "Permission groups" },
]

export default function OrganizationsSidebar(_props: {
  extensionId: string
}): ReactElement {
  const { view } = useOrganizationsView()
  const active = view === "permission-group-editor" ? "permission-groups" : view

  return (
    <div className="flex flex-col gap-3 px-1">
      <nav className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOrganizationsView(item.id)}
            className={cn(
              "rounded-none px-2 py-1.5 text-left text-xs transition-colors",
              active === item.id
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
