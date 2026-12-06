import { Link } from "@tanstack/react-router"
import { cn } from "@workspace/ui/lib/utils"
import type { ReactElement } from "react"

import { useDocs } from "./docs-context"
import type { DocsNavItem } from "./types"

function NavLink({
  item,
  activeSlug,
  hrefForSlug,
}: {
  item: DocsNavItem
  activeSlug: string
  hrefForSlug: (slug: string) => string
}): ReactElement {
  const active = item.slug === activeSlug
  return (
    <Link
      to={hrefForSlug(item.slug)}
      activeOptions={{ exact: true }}
      className={cn(
        "block px-2.5 py-1.5 text-sm transition-colors",
        active
          ? "bg-muted font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      )}
      aria-current={active ? "page" : undefined}
    >
      {item.title}
    </Link>
  )
}

function NavSection({
  items,
  activeSlug,
  hrefForSlug,
}: {
  items: DocsNavItem[]
  activeSlug: string
  hrefForSlug: (slug: string) => string
}): ReactElement {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <li key={item.slug || "index"}>
          <NavLink
            item={item}
            activeSlug={activeSlug}
            hrefForSlug={hrefForSlug}
          />
          {item.children?.length ? (
            <div className="ms-2 border-l border-border ps-1">
              <NavSection
                items={item.children}
                activeSlug={activeSlug}
                hrefForSlug={hrefForSlug}
              />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export function DocsSidebar({
  activeSlug,
  className,
}: {
  activeSlug: string
  className?: string
}): ReactElement {
  const docs = useDocs()

  return (
    <nav
      data-slot="docs-sidebar"
      aria-label="Documentation"
      className={cn("min-h-0 overflow-y-auto px-3 py-4", className)}
    >
      <p className="mb-3 px-2.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        Docs
      </p>
      <NavSection
        items={docs.nav}
        activeSlug={activeSlug}
        hrefForSlug={docs.hrefForSlug}
      />
    </nav>
  )
}
