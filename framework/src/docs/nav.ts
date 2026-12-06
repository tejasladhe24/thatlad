import type { DocsNavItem } from "./types"

/** Flatten nav for search and slug lookup. */
export function flattenDocsNav(items: DocsNavItem[]): DocsNavItem[] {
  const out: DocsNavItem[] = []
  for (const item of items) {
    out.push(item)
    if (item.children?.length) {
      out.push(...flattenDocsNav(item.children))
    }
  }
  return out
}
