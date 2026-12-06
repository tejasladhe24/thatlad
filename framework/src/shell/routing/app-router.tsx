import {
  Outlet,
  RouterProvider,
  createBrowserHistory,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  redirect,
  type RouterHistory,
} from "@tanstack/react-router"
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react"

import {
  DocsIndexPage,
  DocsSlugPage,
  ProjectDocsLayout,
  docsConfigFromRegistry,
  type DocsConfig,
  type DocsRegistry,
} from "../../docs"
import type { ExtensionRegistry } from "../../extensions/types"
import type { IShellStore } from "../ports"
import { ShellRoot } from "../shell-root"
import { ShellStore } from "../shell-store"
import { createRouteStoreSync } from "./route-store-sync"
import { NotFoundPage } from "./not-found-page"
import { parseSearchString, stringifySearchRecord } from "./search"

export type CreateAppRouterOptions = {
  registry: ExtensionRegistry
  title?: string
  store?: IShellStore
  dashboard?: ComponentType
  dashboardSidebar?: ComponentType
  /** Optional controls beside the title in the top-bar center. */
  topBarCenter?: ReactNode
  /** Optional controls for the shell top-bar end slot. */
  topBarEnd?: ReactNode
  /** Start at this pathname with in-memory history (tests / SSR). */
  initialPathname?: string
  /**
   * Docs host + page extensions from `virtual:thatlad-docs-registry`
   * (`docs/module.ts` + `docs/<page>/module.ts`).
   */
  docsRegistry?: DocsRegistry
  /** Optional override; defaults to config built from `docsRegistry`. */
  docs?: DocsConfig
}

export type AppRouterProps = CreateAppRouterOptions

const RenderNothing = (): null => null

/**
 * Build the Shell router (code-based route tree).
 *
 * `_shell` (pathless layout) mounts Shell chrome once. Its children render
 * nothing: pages stay mounted in MainCanvas, driven by the store. A sync
 * controller keeps URL ↔ store in step.
 *
 * `/docs` is a sibling of `_shell` — Mintlify-like Project docs chrome.
 */
export function createAppRouter(options: CreateAppRouterOptions) {
  const title = options.title ?? "thatlad"
  const registry = options.registry
  const store = options.store ?? new ShellStore()
  const docsConfig: DocsConfig = {
    ...docsConfigFromRegistry(options.docsRegistry),
    ...options.docs,
    basePath: "/docs",
    showBackToApp: true,
    backHref: options.docs?.backHref ?? "/",
  }

  const history: RouterHistory =
    options.initialPathname != null
      ? createMemoryHistory({ initialEntries: [options.initialPathname] })
      : createBrowserHistory()

  const sync = createRouteStoreSync(history, store)
  sync.bootstrap()

  const rootRoute = createRootRoute({
    component: Outlet,
    notFoundComponent: () => <NotFoundPage title={title} />,
  })

  function ShellLayout(): ReactElement {
    useEffect(() => {
      return sync.start()
    }, [])

    return (
      <>
        <ShellRoot
          registry={registry}
          title={title}
          store={store}
          dashboard={options.dashboard}
          dashboardSidebar={options.dashboardSidebar}
          topBarCenter={options.topBarCenter}
          topBarEnd={options.topBarEnd}
        />
        <Outlet />
      </>
    )
  }

  const shellRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: "_shell",
    beforeLoad: () => {
      sync.applyLocation()
    },
    component: ShellLayout,
  })

  const homeRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: "/",
    component: RenderNothing,
  })

  const settingsRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: "settings",
    component: RenderNothing,
  })

  const extensionsRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: "extensions",
    component: RenderNothing,
  })

  const extensionRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: "ext/$extensionId/{-$section}/{-$entry}",
    beforeLoad: ({ params }) => {
      const id = params.extensionId
      if (id === "home") throw redirect({ href: "/" })
      if (id === "settings") throw redirect({ href: "/settings" })
      if (id === "extensions") throw redirect({ href: "/extensions" })
      const extension = registry.extensions.find((ext) => ext.id === id)
      if (!extension?.views.page) throw notFound()
    },
    component: RenderNothing,
  })

  function DocsLayout(): ReactElement {
    return <ProjectDocsLayout config={docsConfig} />
  }

  const docsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "docs",
    component: DocsLayout,
  })

  const docsIndexRoute = createRoute({
    getParentRoute: () => docsRoute,
    path: "/",
    component: DocsIndexPage,
  })

  const docsSlugRoute = createRoute({
    getParentRoute: () => docsRoute,
    path: "$slug",
    component: DocsSlugPage,
  })

  const catchAllRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$",
    beforeLoad: () => {
      throw notFound()
    },
    component: RenderNothing,
  })

  const routeTree = rootRoute.addChildren([
    shellRoute.addChildren([
      homeRoute,
      settingsRoute,
      extensionsRoute,
      extensionRoute,
    ]),
    docsRoute.addChildren([docsIndexRoute, docsSlugRoute]),
    catchAllRoute,
  ])

  const router = createRouter({
    routeTree,
    history,
    parseSearch: parseSearchString,
    stringifySearch: stringifySearchRecord,
    defaultPendingMs: 100,
    defaultPendingMinMs: 0,
  })

  return { router, history, sync, store }
}

export type AppRouterInstance = ReturnType<typeof createAppRouter>

/** Shell root: owns workspace routing + Shell chrome. */
export function AppRouter(props: AppRouterProps): ReactElement {
  const [app] = useState(() => createAppRouter(props))
  return <RouterProvider router={app.router} />
}
