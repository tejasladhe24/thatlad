import { useNavigate, useParams } from "@tanstack/react-router"
import type { ReactElement } from "react"

import { cn } from "@workspace/ui/lib/utils"

import {
  organizationMembersPath,
  organizationPermissionGroupsPath,
} from "../utils/organization-paths"

const NAV_ITEMS = [
  { id: "members" as const, label: "Members", href: organizationMembersPath },
  {
    id: "permission-groups" as const,
    label: "Permission groups",
    href: organizationPermissionGroupsPath,
  },
]

export default function OrganizationsSidebar(_props: {
  extensionId: string
}): ReactElement {
  const navigate = useNavigate()
  const { section } = useParams({ strict: false })
  const active =
    section === "permission-groups" ? "permission-groups" : "members"

  return (
    <div className="flex flex-col gap-3 px-1">
      <nav className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              void navigate({ href: item.href })
            }}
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
