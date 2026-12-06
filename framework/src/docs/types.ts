import type { ComponentType } from "react"

/** One entry in the docs sidebar / search index. */
export type DocsNavItem = {
  title: string
  /** Path under `/docs` (`""` for index, `"glossary"` for `/docs/glossary`). */
  slug: string
  description?: string
  children?: DocsNavItem[]
}

export type DocsPageMeta = {
  title: string
  description?: string
  slug: string
}

export type DocsPageModule = {
  meta: DocsPageMeta
  Page: ComponentType
}
