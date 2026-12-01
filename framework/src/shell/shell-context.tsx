import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react"

import type {
  ExtensionRegistry,
  ShellExtensionEntry,
} from "../extensions/types.ts"
import type { IShellStore, ShellState } from "./ports.ts"
import { ShellStore } from "./shell-store.ts"

export interface ShellContextValue {
  registry: ExtensionRegistry
  title: string
  store: IShellStore
}

const ShellContext = createContext<ShellContextValue | null>(null)

export interface ShellProviderProps {
  registry: ExtensionRegistry
  title?: string
  store?: IShellStore
  children: ReactNode
}

export function ShellProvider({
  registry,
  title = "thatlad",
  store: injectedStore,
  children,
}: ShellProviderProps): ReactElement {
  const store = useMemo(() => {
    if (injectedStore) return injectedStore
    return new ShellStore()
  }, [injectedStore])

  const value = useMemo(
    () => ({ registry, title, store }),
    [registry, title, store]
  )

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>
}

export function useShellContext(): ShellContextValue {
  const value = useContext(ShellContext)
  if (!value) {
    throw new Error("useShellContext must be used within ShellProvider")
  }
  return value
}

export function useShellState(): ShellState {
  const { store } = useShellContext()
  return useSyncExternalStore(
    (listener) => store.subscribe(listener),
    () => store.getSnapshot(),
    () => store.getSnapshot()
  )
}

export function useActiveExtension(): ShellExtensionEntry | null {
  const { registry } = useShellContext()
  const { activeViewId } = useShellState()
  return (
    registry.extensions.find((extension) => extension.id === activeViewId) ??
    null
  )
}

export function useSortedExtensions(): ShellExtensionEntry[] {
  const { registry } = useShellContext()
  return useMemo(
    () =>
      [...registry.extensions].sort(
        (a, b) => a.order - b.order || a.id.localeCompare(b.id)
      ),
    [registry.extensions]
  )
}
