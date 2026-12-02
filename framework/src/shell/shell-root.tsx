import { cn } from "@workspace/ui/lib/utils"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  usePanelRef,
} from "@workspace/ui/components/resizable"
import { Toaster, toast } from "@workspace/ui/components/toast"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import {
  useEffect,
  useRef,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react"

import type { ExtensionRegistry } from "../extensions/types"
import type { IShellStore } from "./ports"
import { ActivityRail } from "./chrome/activity-rail"
import { CommandPalette } from "./chrome/command-palette"
import { HiddenSlot } from "./chrome/hidden-slot"
import { LeftSidebarSlot } from "./chrome/left-sidebar-slot"
import { MainWorkspace } from "./chrome/main-workspace"
import { RightSheetSlot } from "./chrome/right-sheet-slot"
import { RightSidebarSlot } from "./chrome/right-sidebar-slot"
import {
  leftSidebarColumnHasContent,
  rightSidebarColumnHasContent,
} from "./chrome/sidebar-column-visible"
import { StatusBar } from "./chrome/status-bar"
import { TopBar } from "./chrome/top-bar"
import {
  ShellProvider,
  useActiveExtension,
  useShellState,
} from "./shell-context"

/** Default expanded sidebar width (px); also used after toggle if expand() undershoots. */
const SIDEBAR_DEFAULT_SIZE_PX = 256
const SIDEBAR_MIN_SIZE_PX = 180
const SIDEBAR_MAX_SIZE_PX = 480

const RIGHT_SIDEBAR_DEFAULT_SIZE_PX = 320
const RIGHT_SIDEBAR_MIN_SIZE_PX = 240
const RIGHT_SIDEBAR_MAX_SIZE_PX = 480

export interface ShellRootProps {
  registry: ExtensionRegistry
  title?: string
  store?: IShellStore
  /** App-owned Home page. */
  dashboard?: ComponentType
  /** App-owned Home sidebar. */
  dashboardSidebar?: ComponentType
  /** Optional controls rendered beside the title in the top-bar center. */
  topBarCenter?: ReactNode
  /** Optional controls rendered in the top-bar end slot (e.g. sign out). */
  topBarEnd?: ReactNode
}

export function ShellRoot({
  registry,
  title,
  store,
  dashboard,
  dashboardSidebar,
  topBarCenter,
  topBarEnd,
}: ShellRootProps): ReactElement {
  return (
    <ShellProvider registry={registry} title={title} store={store}>
      <Toaster toastManager={toast}>
        <TooltipProvider>
          <ShellChrome
            dashboard={dashboard}
            dashboardSidebar={dashboardSidebar}
            topBarCenter={topBarCenter}
            topBarEnd={topBarEnd}
          />
        </TooltipProvider>
      </Toaster>
    </ShellProvider>
  )
}

function ShellChrome({
  dashboard,
  dashboardSidebar,
  topBarCenter,
  topBarEnd,
}: {
  dashboard?: ComponentType
  dashboardSidebar?: ComponentType
  topBarCenter?: ReactNode
  topBarEnd?: ReactNode
}): ReactElement {
  const { sidebarOpen, rightSidebarOpen, activeViewId } = useShellState()
  const active = useActiveExtension()

  const hasSidebarContent = leftSidebarColumnHasContent({
    activeViewId,
    active,
    hasDashboardSidebar: dashboardSidebar != null,
  })
  const sidebarExpanded = sidebarOpen && hasSidebarContent
  const hasRightSidebarContent = rightSidebarColumnHasContent({
    activeViewId,
    active,
  })
  const rightSidebarExpanded = rightSidebarOpen && hasRightSidebarContent

  const sidebarPanelRef = usePanelRef()
  const rightSidebarPanelRef = usePanelRef()
  const lastSidebarSizePxRef = useRef(SIDEBAR_DEFAULT_SIZE_PX)
  const lastRightSidebarSizePxRef = useRef(RIGHT_SIDEBAR_DEFAULT_SIZE_PX)

  useEffect(() => {
    const panel = sidebarPanelRef.current
    if (!panel) return
    if (sidebarExpanded) {
      if (panel.isCollapsed()) {
        panel.expand()
      }
      panel.resize(lastSidebarSizePxRef.current)
    } else if (!panel.isCollapsed()) {
      const { inPixels } = panel.getSize()
      if (inPixels >= SIDEBAR_MIN_SIZE_PX) {
        lastSidebarSizePxRef.current = Math.min(SIDEBAR_MAX_SIZE_PX, inPixels)
      }
      panel.collapse()
    }
  }, [sidebarExpanded, sidebarPanelRef])

  useEffect(() => {
    const panel = rightSidebarPanelRef.current
    if (!panel) return
    if (rightSidebarExpanded) {
      if (panel.isCollapsed()) {
        panel.expand()
      }
      panel.resize(lastRightSidebarSizePxRef.current)
    } else if (!panel.isCollapsed()) {
      const { inPixels } = panel.getSize()
      if (inPixels >= RIGHT_SIDEBAR_MIN_SIZE_PX) {
        lastRightSidebarSizePxRef.current = Math.min(
          RIGHT_SIDEBAR_MAX_SIZE_PX,
          inPixels
        )
      }
      panel.collapse()
    }
  }, [rightSidebarExpanded, rightSidebarPanelRef])

  return (
    <div
      data-slot="thatlad-shell"
      className="flex h-full max-h-dvh min-h-dvh w-full flex-col overflow-hidden bg-background text-foreground"
    >
      <TopBar centerSlot={topBarCenter} endSlot={topBarEnd} />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityRail />
        <ResizablePanelGroup
          orientation="horizontal"
          className="min-h-0 min-w-0 flex-1"
          resizeTargetMinimumSize={{ coarse: 24, fine: 12 }}
          data-sidebar-expanded={sidebarExpanded ? "true" : "false"}
          data-right-sidebar-expanded={rightSidebarExpanded ? "true" : "false"}
        >
          <ResizablePanel
            id="shell-sidebar"
            panelRef={sidebarPanelRef}
            collapsible
            collapsedSize={0}
            defaultSize={sidebarExpanded ? SIDEBAR_DEFAULT_SIZE_PX : 0}
            minSize={SIDEBAR_MIN_SIZE_PX}
            maxSize={SIDEBAR_MAX_SIZE_PX}
            groupResizeBehavior="preserve-pixel-size"
            className="min-h-0"
          >
            <LeftSidebarSlot dashboardSidebar={dashboardSidebar} />
          </ResizablePanel>
          <ResizableHandle
            withHandle
            disabled={!sidebarExpanded}
            className={cn(
              "w-1.5",
              !sidebarExpanded && "pointer-events-none opacity-0"
            )}
          />
          <ResizablePanel
            id="shell-main"
            defaultSize="100%"
            minSize="40%"
            className="min-h-0 min-w-0"
          >
            <MainWorkspace dashboard={dashboard} />
          </ResizablePanel>
          <ResizableHandle
            withHandle
            disabled={!rightSidebarExpanded}
            className={cn(
              "w-1.5",
              !rightSidebarExpanded && "pointer-events-none opacity-0"
            )}
          />
          <ResizablePanel
            id="shell-right-sidebar"
            panelRef={rightSidebarPanelRef}
            collapsible
            collapsedSize={0}
            defaultSize={
              rightSidebarExpanded ? RIGHT_SIDEBAR_DEFAULT_SIZE_PX : 0
            }
            minSize={RIGHT_SIDEBAR_MIN_SIZE_PX}
            maxSize={RIGHT_SIDEBAR_MAX_SIZE_PX}
            groupResizeBehavior="preserve-pixel-size"
            className="min-h-0"
          >
            <RightSidebarSlot />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <StatusBar />
      <HiddenSlot />
      <RightSheetSlot />
      <CommandPalette />
    </div>
  )
}
