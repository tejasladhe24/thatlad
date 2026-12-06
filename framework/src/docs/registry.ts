import { createElement, type ComponentType } from "react"

import { EMPTY_PROJECT_DOCS, type DocsConfig } from "./docs-context"
import type {
  DocsExtensionMeta,
  DocsHostMeta,
  DocsPageComponent,
} from "./define-docs"
import type { DocsNavItem, DocsPageModule } from "./types"

export type DocsRegistryPage = {
  id: string
  meta: DocsExtensionMeta
  slug: string
  order: number
  Page: DocsPageComponent
  contributions: Record<string, unknown[]>
}

export type DocsRegistry = {
  host: {
    meta: DocsHostMeta
    contributions: Record<string, unknown[]>
  } | null
  pages: DocsRegistryPage[]
  contributions: Record<string, unknown[]>
}

export const EMPTY_DOCS_REGISTRY: DocsRegistry = {
  host: null,
  pages: [],
  contributions: {},
}

function resolveSlug(id: string, meta: DocsExtensionMeta): string {
  if (meta.slug !== undefined) return meta.slug
  if (id === "overview" || id === "index") return ""
  return id
}

export function toDocsRegistryPage(
  id: string,
  meta: DocsExtensionMeta,
  Page: DocsPageComponent,
  contributions: Record<string, unknown[]> = {}
): DocsRegistryPage {
  return {
    id,
    meta,
    slug: resolveSlug(id, meta),
    order: meta.order ?? 100,
    Page,
    contributions,
  }
}

/** Build DocsShell config from a scanned docs registry. */
export function docsConfigFromRegistry(
  registry: DocsRegistry | null | undefined
): DocsConfig {
  if (!registry?.pages.length) {
    return {
      ...EMPTY_PROJECT_DOCS,
      title: registry?.host?.meta.title ?? registry?.host?.meta.name ?? "Docs",
    }
  }

  const pages = [...registry.pages].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    return a.id.localeCompare(b.id)
  })

  const nav: DocsNavItem[] = pages.map((page) => ({
    title: page.meta.name,
    slug: page.slug,
    description: page.meta.description,
  }))

  const pageModules: DocsPageModule[] = pages.map((page) => {
    const Page: ComponentType = function DocsRegistryPageView() {
      return createElement(page.Page, { extensionId: page.id })
    }
    return {
      meta: {
        title: page.meta.name,
        description: page.meta.description,
        slug: page.slug,
      },
      Page,
    }
  })

  return {
    title: registry.host?.meta.title ?? registry.host?.meta.name ?? "Docs",
    basePath: "/docs",
    nav,
    pages: pageModules,
    showBackToApp: true,
    backHref: "/",
  }
}
