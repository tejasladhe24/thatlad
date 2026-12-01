import {
  createContext,
  useContext,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react"

import {
  PlatformClient,
  PlatformClientProvider,
} from "@thatlad/framework/client"

export interface ConsoleHostValue {
  consoleUserId: string
}

const ConsoleHostContext = createContext<ConsoleHostValue | null>(null)

export interface ConsoleHostProviderProps {
  /** Relative or absolute platform API base (empty = same origin / Vite proxy). */
  platformBaseUrl?: string
  consoleUserId: string
  children: ReactNode
}

/**
 * Console composition root for in-process extensions.
 * Wires PlatformClient + Plane A console identity — extensions use hooks, not app `src/` imports.
 */
export function ConsoleHostProvider({
  platformBaseUrl = "",
  consoleUserId,
  children,
}: ConsoleHostProviderProps): ReactElement {
  const client = useMemo(
    () => new PlatformClient(platformBaseUrl),
    [platformBaseUrl]
  )
  const value = useMemo(() => ({ consoleUserId }), [consoleUserId])

  return (
    <ConsoleHostContext.Provider value={value}>
      <PlatformClientProvider client={client}>
        {children}
      </PlatformClientProvider>
    </ConsoleHostContext.Provider>
  )
}

export function useConsoleHost(): ConsoleHostValue {
  const value = useContext(ConsoleHostContext)
  if (!value) {
    throw new Error("useConsoleHost must be used within ConsoleHostProvider")
  }
  return value
}
