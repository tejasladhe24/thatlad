import { Link, Outlet, useRouterState } from "@tanstack/react-router"
import { cn } from "@workspace/ui/lib/utils"
import { useRef, type ReactElement } from "react"

import { useDocs } from "./docs-context"
import { DocsSearch } from "./docs-search"
import { DocsSidebar } from "./docs-sidebar"
import { DocsThemeToggle } from "./docs-theme-toggle"
import { DocsToc } from "./docs-toc"

export function DocsShell(): ReactElement {
  const docs = useDocs()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const activeSlug = docs.slugFromPathname(pathname) ?? ""
  const articleRef = useRef<HTMLDivElement | null>(null)
  const homeHref = docs.hrefForSlug("")

  return (
    <div
      data-slot="docs-shell"
      className="flex h-svh flex-col bg-background text-foreground"
    >
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-4">
        <Link
          to={homeHref}
          activeOptions={{ exact: true }}
          className="shrink-0 text-sm font-medium tracking-tight text-foreground"
        >
          {docs.title}
        </Link>
        <div className="ms-auto flex items-center gap-2">
          {docs.nav.length > 0 ? (
            <DocsSearch className="hidden sm:inline-flex" />
          ) : null}
          <DocsThemeToggle />
          {docs.showBackToApp ? (
            <Link
              to={docs.backHref ?? "/"}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Back to app
            </Link>
          ) : null}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {docs.nav.length > 0 ? (
          <aside className="hidden w-56 shrink-0 border-e border-border md:block lg:w-60">
            <DocsSidebar activeSlug={activeSlug} className="h-full" />
          </aside>
        ) : null}

        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8">
          <div className="mx-auto flex max-w-6xl gap-10">
            <div className="min-w-0 flex-1">
              {docs.nav.length > 0 ? (
                <div className="mb-6 md:hidden">
                  <DocsSidebar activeSlug={activeSlug} />
                </div>
              ) : null}
              <div ref={articleRef}>
                <Outlet />
              </div>
            </div>
            {docs.nav.length > 0 ? (
              <aside
                className={cn(
                  "sticky top-8 hidden h-fit w-44 shrink-0 xl:block"
                )}
              >
                <DocsToc articleRef={articleRef} pageKey={activeSlug} />
              </aside>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  )
}
