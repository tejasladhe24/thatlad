import {
  createContext,
  useContext,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react"

import type { DocsNavItem, DocsPageModule } from "./types"

export type DocsConfig = {
  /** Header / product label (e.g. "thatlad docs" or "Project docs"). */
  title: string
  /**
   * URL prefix for docs pages.
   * - `"/docs"` — in-app Project docs (AppRouter)
   * - `""` — standalone docs app at site root
   */
  basePath: string
  nav: DocsNavItem[]
  pages: DocsPageModule[]
  /** Show “Back to app” when docs sit beside a product shell. */
  showBackToApp?: boolean
  backHref?: string
}

export type DocsContextValue = DocsConfig & {
  getPage: (slug: string) => DocsPageModule | undefined
  hrefForSlug: (slug: string) => string
  slugFromPathname: (pathname: string) => string | null
}

const DocsContext = createContext<DocsContextValue | null>(null)

export function normalizeDocsBasePath(basePath: string): string {
  if (!basePath || basePath === "/") return ""
  return basePath.replace(/\/+$/, "")
}

export function docsHrefFor(basePath: string, slug: string): string {
  const base = normalizeDocsBasePath(basePath)
  if (!slug) return base || "/"
  return `${base}/${slug}`
}

export function slugFromPathnameFor(
  basePath: string,
  pathname: string
): string | null {
  const base = normalizeDocsBasePath(basePath)
  const trimmed = pathname.replace(/\/+$/, "") || "/"

  if (!base) {
    if (trimmed === "/") return ""
    return trimmed.replace(/^\//, "")
  }

  if (trimmed === base) return ""
  if (!trimmed.startsWith(`${base}/`)) return null
  return trimmed.slice(base.length + 1)
}

export function DocsProvider({
  config,
  children,
}: {
  config: DocsConfig
  children: ReactNode
}): ReactElement {
  const value = useMemo<DocsContextValue>(() => {
    const bySlug = new Map(config.pages.map((page) => [page.meta.slug, page]))
    return {
      ...config,
      basePath: normalizeDocsBasePath(config.basePath),
      showBackToApp: config.showBackToApp ?? false,
      backHref: config.backHref ?? "/",
      getPage: (slug) => bySlug.get(slug),
      hrefForSlug: (slug) => docsHrefFor(config.basePath, slug),
      slugFromPathname: (pathname) =>
        slugFromPathnameFor(config.basePath, pathname),
    }
  }, [config])

  return <DocsContext.Provider value={value}>{children}</DocsContext.Provider>
}

export function useDocs(): DocsContextValue {
  const value = useContext(DocsContext)
  if (!value) {
    throw new Error("useDocs must be used within a DocsProvider")
  }
  return value
}

/** Default Project docs config until the app registers content (ticket 33). */
export const EMPTY_PROJECT_DOCS: DocsConfig = {
  title: "Docs",
  basePath: "/docs",
  nav: [],
  pages: [],
  showBackToApp: true,
  backHref: "/",
}
