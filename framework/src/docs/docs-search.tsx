import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import { useNavigate } from "@tanstack/react-router"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { useEffect, useMemo, useState, type ReactElement } from "react"

import { useDocs } from "./docs-context"
import { flattenDocsNav } from "./nav"

function matchesQuery(
  title: string,
  description: string | undefined,
  query: string
): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return (
    title.toLowerCase().includes(q) ||
    (description?.toLowerCase().includes(q) ?? false)
  )
}

export function DocsSearch({
  className,
}: {
  className?: string
}): ReactElement {
  const docs = useDocs()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const pages = useMemo(() => flattenDocsNav(docs.nav), [docs.nav])

  const results = useMemo(
    () =>
      pages.filter((page) => matchesQuery(page.title, page.description, query)),
    [pages, query]
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (!open) setQuery("")
  }, [open])

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          "h-8 min-w-40 justify-start gap-2 text-muted-foreground",
          className
        )}
        onClick={() => setOpen(true)}
        aria-label="Search docs"
      >
        <MagnifyingGlassIcon className="size-3.5" />
        <span className="flex-1 text-left text-xs">Search docs…</span>
        <kbd className="pointer-events-none hidden rounded-none border border-border px-1 font-mono text-[10px] text-muted-foreground sm:inline">
          ⌘K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 p-0 sm:max-w-lg" showCloseButton>
          <DialogHeader className="border-b border-border px-3 py-2.5">
            <DialogTitle className="sr-only">Search docs</DialogTitle>
            <DialogDescription className="sr-only">
              Filter documentation pages by title or description.
            </DialogDescription>
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search docs…"
              autoFocus
              className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
          </DialogHeader>
          <ul className="max-h-72 overflow-y-auto p-1">
            {results.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-muted-foreground">
                No matching pages.
              </li>
            ) : (
              results.map((page) => (
                <li key={page.slug || "index"}>
                  <button
                    type="button"
                    className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left hover:bg-muted"
                    onClick={() => {
                      void navigate({ to: docs.hrefForSlug(page.slug) })
                      setOpen(false)
                    }}
                  >
                    <span className="text-sm text-foreground">
                      {page.title}
                    </span>
                    {page.description ? (
                      <span className="text-xs text-muted-foreground">
                        {page.description}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))
            )}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}
