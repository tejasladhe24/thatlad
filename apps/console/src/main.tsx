import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { docsRegistry } from "virtual:thatlad-docs-registry"
import { registry } from "virtual:thatlad-registry"

import "@workspace/ui/globals.css"
import {
  AppRouter,
  ErrorToastDrain,
  ThemeProvider,
} from "@thatlad/framework/shell"
import { Toaster, toast } from "@workspace/ui/components/toast"

import { OrganizationSwitcher } from "@/auth/organization-switcher"
import { SessionGate } from "@/auth/session-gate"
import { SignOutButton } from "@/auth/sign-out-button"
import { ConsoleHomeDashboard } from "@/components/home-dashboard"
import { ConsoleHostProvider } from "@/host"

const root = document.getElementById("root")
if (!root) {
  throw new Error("Root element #root not found")
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="thatlad-theme">
      <Toaster toastManager={toast}>
        <ErrorToastDrain registry={registry} />
        <SessionGate>
          {(session) => (
            <ConsoleHostProvider
              key={session.organizationId}
              consoleUserId={session.userId}
              email={session.email}
              organizationId={session.organizationId}
              organizations={session.organizations}
              selectOrganization={session.selectOrganization}
              openOrganizationPicker={session.openOrganizationPicker}
            >
              <AppRouter
                registry={registry}
                docsRegistry={docsRegistry}
                title="thatlad"
                dashboard={ConsoleHomeDashboard}
                topBarCenter={<OrganizationSwitcher />}
                topBarEnd={<SignOutButton />}
              />
            </ConsoleHostProvider>
          )}
        </SessionGate>
      </Toaster>
    </ThemeProvider>
  </StrictMode>
)
