import {
  createContext,
  useContext,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react"

import { DatabaseClient } from "@thatlad/database"
import { EnvironmentsClient } from "@thatlad/environments"
import {
  DatabaseClientProvider,
  EnvironmentsClientProvider,
  PlatformClient,
  PlatformClientProvider,
  VaultClientProvider,
  type Organization,
} from "@thatlad/framework/client"
import { VaultClient } from "@thatlad/vault"

import { PermissionsProvider } from "@/permissions/can"

export interface ConsoleHostValue {
  consoleUserId: string
  email?: string
  organizationId: string
  organizations: Organization[]
  selectOrganization: (organizationId: string) => void
  openOrganizationPicker: () => void
}

const ConsoleHostContext = createContext<ConsoleHostValue | null>(null)

export interface ConsoleHostProviderProps {
  /** Relative or absolute platform API base (empty = same origin / Vite proxy). */
  platformBaseUrl?: string
  /** Session-derived ConsoleUser id (better-auth user.id). */
  consoleUserId: string
  email?: string
  organizationId: string
  organizations: Organization[]
  selectOrganization: (organizationId: string) => void
  openOrganizationPicker: () => void
  children: ReactNode
}

/**
 * Console composition root for in-process extensions.
 * Wires PlatformClient + Database/Environments/Vault clients + Plane A identity —
 * extensions use hooks, not app `src/` imports.
 */
export function ConsoleHostProvider({
  platformBaseUrl = "",
  consoleUserId,
  email,
  organizationId,
  organizations,
  selectOrganization,
  openOrganizationPicker,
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
  const environmentsClient = useMemo(
    () => new EnvironmentsClient({ platformUrl: platformBaseUrl }),
    [platformBaseUrl]
  )
  const vaultClient = useMemo(
    () => new VaultClient({ platformUrl: platformBaseUrl }),
    [platformBaseUrl]
  )
  const value = useMemo(
    () => ({
      consoleUserId,
      email,
      organizationId,
      organizations,
      selectOrganization,
      openOrganizationPicker,
    }),
    [
      consoleUserId,
      email,
      organizationId,
      organizations,
      selectOrganization,
      openOrganizationPicker,
    ]
  )

  return (
    <ConsoleHostContext.Provider value={value}>
      <PlatformClientProvider client={client}>
        <DatabaseClientProvider client={databaseClient}>
          <EnvironmentsClientProvider client={environmentsClient}>
            <VaultClientProvider client={vaultClient}>
              <PermissionsProvider>{children}</PermissionsProvider>
            </VaultClientProvider>
          </EnvironmentsClientProvider>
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
