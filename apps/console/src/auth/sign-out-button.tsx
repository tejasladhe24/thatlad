import { useState, type ReactElement } from "react"

import { Button } from "@workspace/ui/components/button"

import { clearStoredOrganizationId } from "@/auth/active-organization"
import { useConsoleHost } from "@/host"
import { authClient } from "@/lib/auth-client"

export function SignOutButton(): ReactElement {
  const { consoleUserId } = useConsoleHost()
  const [busy, setBusy] = useState(false)

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 text-xs text-muted-foreground"
      disabled={busy}
      onClick={() => {
        setBusy(true)
        clearStoredOrganizationId(consoleUserId)
        void authClient.signOut().finally(() => setBusy(false))
      }}
    >
      Sign out
    </Button>
  )
}
