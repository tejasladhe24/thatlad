import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { registry } from "virtual:thatlad-registry"

import "@workspace/ui/globals.css"
import { AppRouter } from "@thatlad/framework/shell"

import { SessionGate } from "@/auth/session-gate"
import { SignOutButton } from "@/auth/sign-out-button"
import { ConsoleHomeDashboard } from "@/components/home-dashboard"
import { ThemeProvider } from "@/components/theme-provider"
import { ConsoleHostProvider } from "@/host"

const root = document.getElementById("root")
if (!root) {
  throw new Error("Root element #root not found")
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="thatlad-theme">
      <SessionGate>
        {(session) => (
          <ConsoleHostProvider
            consoleUserId={session.userId}
            email={session.email}
          >
            <AppRouter
              registry={registry}
              title="thatlad"
              dashboard={ConsoleHomeDashboard}
              topBarEnd={<SignOutButton />}
            />
          </ConsoleHostProvider>
        )}
      </SessionGate>
    </ThemeProvider>
  </StrictMode>
)
