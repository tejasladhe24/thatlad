import { cn } from "@workspace/ui/lib/utils"
import {
  useLayoutEffect,
  useState,
  type ReactElement,
  type RefObject,
} from "react"

export type DocsTocHeading = {
  id: string
  text: string
  level: 2 | 3
}

function collectHeadings(root: HTMLElement | null): DocsTocHeading[] {
  if (!root) return []
  const nodes = root.querySelectorAll("h2[id], h3[id]")
  const out: DocsTocHeading[] = []
  nodes.forEach((node) => {
    if (!(node instanceof HTMLElement)) return
    const level = node.tagName === "H2" ? 2 : 3
    const text = node.textContent?.trim() ?? ""
    if (!node.id || !text) return
    out.push({ id: node.id, text, level })
  })
  return out
}

export function DocsToc({
  articleRef,
  pageKey,
  className,
}: {
  articleRef: RefObject<HTMLDivElement | null>
  /** Re-scan headings when the active page changes. */
  pageKey: string
  className?: string
}): ReactElement | null {
  const [headings, setHeadings] = useState<DocsTocHeading[]>([])

  useLayoutEffect(() => {
    setHeadings(collectHeadings(articleRef.current))
  }, [articleRef, pageKey])

  if (headings.length === 0) return null

  return (
    <nav
      data-slot="docs-toc"
      aria-label="On this page"
      className={cn("min-h-0 overflow-y-auto px-3 py-4", className)}
    >
      <p className="mb-3 px-2.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        On this page
      </p>
      <ul className="space-y-1">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={cn(
                "block py-1 text-sm text-muted-foreground transition-colors hover:text-foreground",
                heading.level === 3 ? "ps-4" : "ps-2.5"
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
