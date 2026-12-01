import type { ComponentType, ReactElement } from "react"

import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
} from "../builtins"
import { useShellState } from "../shell-context"
import { ExtensionManagerView } from "./extension-manager-view"
import { HomeDashboard } from "./home-dashboard"
import { KeepAlive } from "./keep-alive"
import { MainCanvas } from "./main-canvas"
import { SettingsView } from "./settings-view"

export type MainWorkspaceProps = {
  dashboard?: ComponentType
}

export function MainWorkspace({ dashboard }: MainWorkspaceProps): ReactElement {
  const { activeViewId } = useShellState()
  const isHome = activeViewId === SHELL_HOME_VIEW
  const isSettings = activeViewId === SHELL_SETTINGS_VIEW
  const isExtensions = activeViewId === SHELL_EXTENSIONS_VIEW
  const isMainCanvas = !isHome && !isSettings && !isExtensions

  return (
    <div className="relative h-full min-h-0 min-w-0 overflow-hidden bg-background">
      <div
        className="h-full w-full overflow-auto"
        data-active={isHome ? "true" : "false"}
        hidden={!isHome}
      >
        <HomeDashboard dashboard={dashboard} />
      </div>
      <KeepAlive active={isSettings} className="h-full w-full overflow-hidden">
        <SettingsView />
      </KeepAlive>
      <KeepAlive
        active={isExtensions}
        className="h-full w-full overflow-hidden"
        data-slot="extensions-view-host-wrap"
      >
        <ExtensionManagerView />
      </KeepAlive>
      <div
        className="h-full w-full overflow-hidden"
        data-active={isMainCanvas ? "true" : "false"}
        hidden={!isMainCanvas}
      >
        <MainCanvas />
      </div>
    </div>
  )
}
