import {
  RouterProvider,
  createBrowserHistory,
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory,
} from "@tanstack/react-router"
import { useState, type ReactElement } from "react"

import {
  parseSearchString,
  stringifySearchRecord,
} from "../shell/routing/search"
import { DocsProvider, type DocsConfig } from "./docs-context"
import { DocsIndexPage, DocsSlugPage } from "./docs-page"
import { DocsShell } from "./docs-shell"

export type CreateDocsRouterOptions = {
  config: DocsConfig
  history?: RouterHistory
}

/**
 * Standalone docs site router (site root = docs home).
 * Used by `apps/docs`. In-app Project docs use AppRouter `/docs` instead.
 */
export function createDocsRouter(options: CreateDocsRouterOptions) {
  const history = options.history ?? createBrowserHistory()
  const config: DocsConfig = {
    ...options.config,
    basePath: "",
    showBackToApp: false,
  }

  function DocsRoot(): ReactElement {
    return (
      <DocsProvider config={config}>
        <DocsShell />
      </DocsProvider>
    )
  }

  const rootRoute = createRootRoute({
    component: DocsRoot,
  })

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: DocsIndexPage,
  })

  const slugRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$slug",
    component: DocsSlugPage,
  })

  const routeTree = rootRoute.addChildren([indexRoute, slugRoute])

  const router = createRouter({
    routeTree,
    history,
    parseSearch: parseSearchString,
    stringifySearch: stringifySearchRecord,
    defaultPendingMs: 100,
    defaultPendingMinMs: 0,
  })

  return { router, history }
}

export type DocsRouterInstance = ReturnType<typeof createDocsRouter>

export function DocsApp(props: { config: DocsConfig }): ReactElement {
  const [app] = useState(() => createDocsRouter({ config: props.config }))
  return <RouterProvider router={app.router} />
}

/** Layout route component for AppRouter `/docs` (Project docs). */
export function ProjectDocsLayout({
  config,
}: {
  config: DocsConfig
}): ReactElement {
  return (
    <DocsProvider config={config}>
      <DocsShell />
    </DocsProvider>
  )
}
