export { mountShell, type MountShellOptions } from "./mount-shell"
export { ShellRoot, type ShellRootProps } from "./shell-root"
export {
  ThemeProvider,
  useTheme,
  type Theme,
  type ThemeProviderProps,
} from "./theme"
export {
  ShellProvider,
  useShellContext,
  useShellState,
  useActiveExtension,
  useSortedExtensions,
  useContributions,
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
  CommandRunContext,
  ExtensionCommand,
  ExtensionViewProps,
  ExtensionViewComponent,
  ExtensionRegistry,
  ShellExtensionEntry,
} from "../extensions/types"
export {
  errorMessages,
  reportError,
  ErrorToastDrain,
  mergeErrorMessages,
  resolveErrorMessage,
  type ErrorToastDrainProps,
  type ReportedError,
} from "./errors"
