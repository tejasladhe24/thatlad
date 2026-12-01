import {
  GearSixIcon,
  HouseIcon,
  SquaresFourIcon,
  type Icon,
} from "@phosphor-icons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import type { ReactElement } from "react"

import type { ShellExtensionEntry } from "../../extensions/types.ts"
import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
} from "../builtins.ts"
import {
  useShellContext,
  useShellState,
  useSortedExtensions,
} from "../shell-context.tsx"
import { resolveActivityIcon } from "./resolve-activity-icon.tsx"

type ActivityItem = {
  id: string
  label: string
  Icon?: Icon
  iconName?: string
}

export function ActivityRail(): ReactElement {
  const { store } = useShellContext()
  const { activeViewId } = useShellState()
  const extensions = useSortedExtensions().filter(
    (extension) => extension.views.page
  )

  const primaryPages = extensions.filter(
    (extension) => extension.activitySection !== "secondary"
  )
  const secondaryPages = extensions.filter(
    (extension) => extension.activitySection === "secondary"
  )

  const primary: ActivityItem[] = [
    { id: SHELL_HOME_VIEW, label: "Home", Icon: HouseIcon },
    ...primaryPages.map(toItem),
  ]
  const secondary: ActivityItem[] = [
    { id: SHELL_EXTENSIONS_VIEW, label: "Extensions", Icon: SquaresFourIcon },
    { id: SHELL_SETTINGS_VIEW, label: "Settings", Icon: GearSixIcon },
    ...secondaryPages.map(toItem),
  ]

  function activate(item: ActivityItem) {
    if (activeViewId === item.id) {
      store.toggleSidebar()
      return
    }
    store.setActiveViewId(item.id)
  }

  function renderItem(item: ActivityItem) {
    const isActive = item.id === activeViewId
    const Icon = item.Icon
    return (
      <Tooltip key={item.id}>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={item.label}
              aria-pressed={isActive}
              data-slot="activity-rail-item"
              data-activity-id={item.id}
              data-active={isActive ? "true" : "false"}
              className={
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground"
              }
              onClick={() => activate(item)}
            />
          }
        >
          {Icon ? (
            <Icon weight={isActive ? "fill" : "regular"} className="size-4" />
          ) : (
            resolveActivityIcon(item.iconName)
          )}
        </TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <aside
      data-slot="activity-rail"
      className="flex h-full min-h-0 w-12 shrink-0 flex-col items-center gap-1 overflow-x-hidden overflow-y-auto border-r border-border bg-sidebar p-2"
    >
      <div
        data-slot="activity-rail-primary"
        className="flex flex-1 flex-col items-center gap-1"
      >
        {primary.map(renderItem)}
      </div>
      <div
        data-slot="activity-rail-secondary"
        className="flex flex-col items-center gap-1 border-t border-border pt-2"
      >
        {secondary.map(renderItem)}
      </div>
    </aside>
  )
}

function toItem(extension: ShellExtensionEntry): ActivityItem {
  return {
    id: extension.id,
    label: extension.name,
    iconName: extension.icon,
  }
}
