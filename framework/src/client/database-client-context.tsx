import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react"

import type { DatabaseClient } from "@thatlad/database"

const DatabaseClientContext = createContext<DatabaseClient | null>(null)

export interface DatabaseClientProviderProps {
  client: DatabaseClient
  children: ReactNode
}

export function DatabaseClientProvider({
  client,
  children,
}: DatabaseClientProviderProps): ReactElement {
  return (
    <DatabaseClientContext.Provider value={client}>
      {children}
    </DatabaseClientContext.Provider>
  )
}

export function useDatabaseClient(): DatabaseClient {
  const client = useContext(DatabaseClientContext)
  if (!client) {
    throw new Error(
      "useDatabaseClient must be used within DatabaseClientProvider"
    )
  }
  return client
}
