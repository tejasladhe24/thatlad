import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"

import { PlatformClient, type Organization } from "@thatlad/framework/client"

import { authClient } from "@/lib/auth-client"
import { reportError } from "@thatlad/framework/shell"

import {
  resolveActiveOrganizationId,
  writeStoredOrganizationId,
} from "./active-organization"
import { CreateOrganizationPage } from "./create-organization-page"
import { LoginPage } from "./login-page"
import { SelectOrganizationPage } from "./select-organization-page"

export type ConsoleSession = {
  userId: string
  email: string
  organizationId: string
  organizations: Organization[]
  selectOrganization: (organizationId: string) => void
  openOrganizationPicker: () => void
}

export function SessionGate({
  children,
}: {
  children: (session: ConsoleSession) => ReactNode
}): ReactElement {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background text-sm text-muted-foreground">
        Loading session…
      </div>
    )
  }

  if (!session?.user) {
    return <LoginPage />
  }

  return (
    <OrganizationGate userId={session.user.id} email={session.user.email}>
      {children}
    </OrganizationGate>
  )
}

function OrganizationGate({
  userId,
  email,
  children,
}: {
  userId: string
  email: string
  children: (session: ConsoleSession) => ReactNode
}): ReactElement {
  const platform = useMemo(() => new PlatformClient({ baseUrl: "" }), [])
  const [organizations, setOrganizations] = useState<Organization[] | null>(
    null
  )
  const [organizationId, setOrganizationId] = useState<string | null>(null)
  /** When true, show select/create even if an active org is already known. */
  const [picking, setPicking] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setError(null)
      setPicking(false)
      setCreating(false)
      try {
        const result = await platform.listOrganizations()
        if (cancelled) return
        const ids = result.items.map((organization) => organization.id)
        const resolved = resolveActiveOrganizationId(userId, ids)
        setOrganizations(result.items)
        setOrganizationId(resolved)
        if (result.items.length === 0) {
          setCreating(true)
        } else if (!resolved) {
          setPicking(true)
        }
      } catch (err) {
        if (!cancelled) {
          reportError(err, "Failed to load Organizations")
          setError("Couldn’t load Organizations. Try refreshing the page.")
          setOrganizations([])
          setOrganizationId(null)
          setCreating(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [platform, userId])

  const selectOrganization = useCallback(
    (nextOrganizationId: string) => {
      writeStoredOrganizationId(userId, nextOrganizationId)
      setOrganizationId(nextOrganizationId)
      setPicking(false)
      setCreating(false)
    },
    [userId]
  )

  const openOrganizationPicker = useCallback(() => {
    setCreating(false)
    setPicking(true)
  }, [])

  const createOrganization = useCallback(
    async (name: string) => {
      setError(null)
      const created = await platform.createOrganization({ name })
      setOrganizations((current) => [...(current ?? []), created])
      selectOrganization(created.id)
    },
    [platform, selectOrganization]
  )

  if (organizations === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background text-sm text-muted-foreground">
        Loading organizations…
      </div>
    )
  }

  if (error && organizations.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-background p-6 text-sm text-muted-foreground">
        <p>{error}</p>
      </div>
    )
  }

  const showShell = Boolean(organizationId) && !picking

  if (showShell && organizationId) {
    return (
      <>
        {children({
          userId,
          email,
          organizationId,
          organizations,
          selectOrganization,
          openOrganizationPicker,
        })}
      </>
    )
  }

  if (creating || organizations.length === 0) {
    return (
      <CreateOrganizationPage
        onCreate={createOrganization}
        onCancel={
          organizations.length > 0 ? () => setCreating(false) : undefined
        }
      />
    )
  }

  return (
    <SelectOrganizationPage
      organizations={organizations}
      onSelect={selectOrganization}
      onCreate={() => setCreating(true)}
      onCancel={organizationId ? () => setPicking(false) : undefined}
    />
  )
}
