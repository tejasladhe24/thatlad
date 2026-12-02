import {
  createContext,
  useContext,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react"

import { DatabaseClient } from "@thatlad/database"
import {
  DatabaseClientProvider,
  PlatformClient,
  PlatformClientProvider,
} from "@thatlad/framework/client"

export interface ConsoleHostValue {
  consoleUserId: string
  email?: string
}

const ConsoleHostContext = createContext<ConsoleHostValue | null>(null)

export interface ConsoleHostProviderProps {
  /** Relative or absolute platform API base (empty = same origin / Vite proxy). */
  platformBaseUrl?: string
  /** Session-derived ConsoleUser id (better-auth user.id). */
  consoleUserId: string
  email?: string
  children: ReactNode
}

/**
 * Console composition root for in-process extensions.
 * Wires PlatformClient + DatabaseClient + Plane A console identity —
 * extensions use hooks, not app `src/` imports.
 */
export function ConsoleHostProvider({
  platformBaseUrl = "",
  consoleUserId,
  email,
  children,
}: ConsoleHostProviderProps): ReactElement {
  const client = useMemo(
    () => new PlatformClient({ baseUrl: platformBaseUrl }),
    [platformBaseUrl]
  )
  const databaseClient = useMemo(
    () => new DatabaseClient({ platformUrl: platformBaseUrl }),
    [platformBaseUrl]
  )
  const value = useMemo(
    () => ({ consoleUserId, email }),
    [consoleUserId, email]
  )

  return (
    <ConsoleHostContext.Provider value={value}>
      <PlatformClientProvider client={client}>
        <DatabaseClientProvider client={databaseClient}>
          {children}
        </DatabaseClientProvider>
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
