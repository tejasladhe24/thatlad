import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react"

import type { PlatformClient } from "./platform-client.ts"

const PlatformClientContext = createContext<PlatformClient | null>(null)

export interface PlatformClientProviderProps {
  client: PlatformClient
  children: ReactNode
}

export function PlatformClientProvider({
  client,
  children,
}: PlatformClientProviderProps): ReactElement {
  return (
    <PlatformClientContext.Provider value={client}>
      {children}
    </PlatformClientContext.Provider>
  )
}

export function usePlatformClient(): PlatformClient {
  const client = useContext(PlatformClientContext)
  if (!client) {
    throw new Error(
      "usePlatformClient must be used within PlatformClientProvider"
    )
  }
  return client
}
