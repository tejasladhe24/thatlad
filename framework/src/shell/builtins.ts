/** Built-in shell views hosted by MainWorkspace (not extension ids). */
export const SHELL_BUILTIN_VIEWS = ["home", "settings", "extensions"] as const

export type ShellBuiltinView = (typeof SHELL_BUILTIN_VIEWS)[number]

export const SHELL_HOME_VIEW = "home" satisfies ShellBuiltinView
export const SHELL_SETTINGS_VIEW = "settings" satisfies ShellBuiltinView
export const SHELL_EXTENSIONS_VIEW = "extensions" satisfies ShellBuiltinView

export function isShellBuiltinView(id: string | null): id is ShellBuiltinView {
  return (
    id === SHELL_HOME_VIEW ||
    id === SHELL_SETTINGS_VIEW ||
    id === SHELL_EXTENSIONS_VIEW
  )
}
