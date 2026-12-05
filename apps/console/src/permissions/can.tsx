import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"

import { PERMISSION_WILDCARD } from "@thatlad/config"
import { usePlatformClient } from "@thatlad/framework/client"

import { useConsoleHost } from "@/host"

type PermissionsState = string[] | null

const PermissionsContext = createContext<{
  permissions: PermissionsState
  refetch: () => Promise<void>
} | null>(null)

export function PermissionsProvider({
  children,
}: {
  children: ReactNode
}): ReactElement {
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()
  const [permissions, setPermissions] = useState<PermissionsState>(null)

  const refetch = useCallback(async () => {
    setPermissions(null)
    try {
      const result = await platform.getMyPermissions(organizationId)
      setPermissions(result.permissions)
    } catch {
      setPermissions([])
    }
  }, [organizationId, platform])

  useEffect(() => {
    void refetch()
  }, [refetch])

  const value = useMemo(
    () => ({ permissions, refetch }),
    [permissions, refetch]
  )

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  )
}

function usePermissionsContext(): {
  permissions: PermissionsState
  refetch: () => Promise<void>
} {
  const value = useContext(PermissionsContext)
  if (!value) {
    throw new Error("useCan must be used within PermissionsProvider")
  }
  return value
}

export function useCan(permission: string): boolean {
  const { permissions } = usePermissionsContext()
  if (permissions === null) return false
  if (permissions.includes(PERMISSION_WILDCARD)) return true
  return permissions.includes(permission)
}

export function usePermissions(): {
  permissions: PermissionsState
  refetch: () => Promise<void>
} {
  return usePermissionsContext()
}

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: string
  children: ReactNode
  fallback?: ReactNode
}): ReactElement | null {
  const allowed = useCan(permission)
  if (!allowed) {
    return fallback ? <>{fallback}</> : null
  }
  return <>{children}</>
}
