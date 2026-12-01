export { mountShell, type MountShellOptions } from "./mount-shell.tsx"
export { ShellApp, type ShellAppProps } from "./shell-app.tsx"
export { ShellRoot, type ShellRootProps } from "./shell-root.tsx"
export {
  ShellProvider,
  useShellContext,
  useShellState,
  useActiveExtension,
  useSortedExtensions,
} from "./shell-context.tsx"
export { ShellStore, type ShellStoreOptions } from "./shell-store.ts"
export type { IShellStore, ShellState } from "./ports.ts"
export {
  SHELL_BUILTIN_VIEWS,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
  SHELL_EXTENSIONS_VIEW,
  isShellBuiltinView,
  type ShellBuiltinView,
} from "./builtins.ts"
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
} from "./routing/index.ts"
export type {
  ExtensionViewProps,
  ExtensionViewComponent,
  ExtensionRegistry,
  ShellExtensionEntry,
} from "../extensions/types.ts"
