export { mountShell, type MountShellOptions } from "./mount-shell"
export { ShellApp, type ShellAppProps } from "./shell-app"
export { ShellRoot, type ShellRootProps } from "./shell-root"
export {
  ShellProvider,
  useShellContext,
  useShellState,
  useActiveExtension,
  useSortedExtensions,
} from "./shell-context"
export { ShellStore, type ShellStoreOptions } from "./shell-store"
export type { IShellStore, ShellState } from "./ports"
export {
  SHELL_BUILTIN_VIEWS,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
  SHELL_EXTENSIONS_VIEW,
  isShellBuiltinView,
  type ShellBuiltinView,
} from "./builtins"
export {
  AppRouter,
  createAppRouter,
  NotFoundPage,
  createRouteStoreSync,
  viewToPath,
  pathToView,
  type AppRouterProps,
  type CreateAppRouterOptions,
  type AppRouterInstance,
  type NotFoundPageProps,
  type RouteTarget,
} from "./routing"
export type {
  ExtensionViewProps,
  ExtensionViewComponent,
  ExtensionRegistry,
  ShellExtensionEntry,
} from "../extensions/types"
