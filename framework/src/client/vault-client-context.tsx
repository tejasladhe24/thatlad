import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react"

import type { VaultClient } from "@thatlad/vault"

const VaultClientContext = createContext<VaultClient | null>(null)

export interface VaultClientProviderProps {
  client: VaultClient
  children: ReactNode
}

export function VaultClientProvider({
  client,
  children,
}: VaultClientProviderProps): ReactElement {
  return (
    <VaultClientContext.Provider value={client}>
      {children}
    </VaultClientContext.Provider>
  )
}

export function useVaultClient(): VaultClient {
  const client = useContext(VaultClientContext)
  if (!client) {
    throw new Error("useVaultClient must be used within VaultClientProvider")
  }
  return client
}
