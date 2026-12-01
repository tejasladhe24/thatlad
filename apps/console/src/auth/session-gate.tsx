import type { ReactElement, ReactNode } from "react"

import { authClient } from "@/lib/auth-client"

import { LoginPage } from "./login-page"

export function SessionGate({
  children,
}: {
  children: (session: { userId: string; email: string }) => ReactNode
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
    <>
      {children({
        userId: session.user.id,
        email: session.user.email,
      })}
    </>
  )
}
