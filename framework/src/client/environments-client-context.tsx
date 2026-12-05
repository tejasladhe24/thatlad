import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react"

import type { EnvironmentsClient } from "@thatlad/environments"

const EnvironmentsClientContext = createContext<EnvironmentsClient | null>(null)

export interface EnvironmentsClientProviderProps {
  client: EnvironmentsClient
  children: ReactNode
}

export function EnvironmentsClientProvider({
  client,
  children,
}: EnvironmentsClientProviderProps): ReactElement {
  return (
    <EnvironmentsClientContext.Provider value={client}>
      {children}
    </EnvironmentsClientContext.Provider>
  )
}

export function useEnvironmentsClient(): EnvironmentsClient {
  const client = useContext(EnvironmentsClientContext)
  if (!client) {
    throw new Error(
      "useEnvironmentsClient must be used within EnvironmentsClientProvider"
    )
  }
  return client
}
