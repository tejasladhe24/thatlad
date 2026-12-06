import { z } from "zod"

import {
  isContributionPoint,
  type ContributionPoint,
} from "../extensions/contribution-point"
import type { ComponentType } from "react"

export type DocsPageProps = {
  extensionId: string
}

export type DocsPageComponent = ComponentType<DocsPageProps>

export const docsHostMetaSchema = z.object({
  id: z.string().min(1).default("docs"),
  name: z.string().min(1).default("Docs"),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
})

export type DocsHostMeta = z.infer<typeof docsHostMetaSchema>
export type DocsHostMetaInput = z.input<typeof docsHostMetaSchema>

export const docsExtensionMetaSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  /** Path under `/docs` (`""` for index). Defaults to folder id (`overview` → `overview`). */
  slug: z.string().optional(),
  order: z.number().int().optional(),
  section: z.string().optional(),
})

export type DocsExtensionMeta = z.infer<typeof docsExtensionMetaSchema>
export type DocsExtensionMetaInput = z.input<typeof docsExtensionMetaSchema>

export type DocsContributeFn = {
  (kind: "docs-page", component: DocsPageComponent): void
  <T>(point: ContributionPoint<T>, item: T): void
}

export type DocsHostModule = {
  meta: DocsHostMeta
  contributions: Record<string, unknown[]>
}

export type DocsExtensionModule = {
  meta: DocsExtensionMeta
  page?: DocsPageComponent
  contributions: Record<string, unknown[]>
}

/**
 * Parent docs host — owns Mintlify-like shell identity and host contribution points.
 * Default-export from `docs/module.ts`.
 */
export function defineDocsHost(
  metaInput: DocsHostMetaInput = {},
  register?: (contribute: DocsContributeFn) => void
): DocsHostModule {
  const meta = docsHostMetaSchema.parse(metaInput)
  const contributions: Record<string, unknown[]> = {}

  function contribute(
    kindOrPoint: "docs-page" | ContributionPoint<unknown>,
    payload: unknown
  ): void {
    if (kindOrPoint === "docs-page") {
      throw new Error(
        "defineDocsHost cannot contribute docs-page — use defineDocsExtension in a child folder"
      )
    }
    if (isContributionPoint(kindOrPoint)) {
      const bucket = contributions[kindOrPoint.id] ?? []
      bucket.push(payload)
      contributions[kindOrPoint.id] = bucket
    }
  }

  register?.(contribute)
  return { meta, contributions }
}

/**
 * Docs page extension — one page under the docs host.
 * Default-export from `docs/<id>/module.ts`.
 */
export function defineDocsExtension(
  metaInput: DocsExtensionMetaInput,
  register: (contribute: DocsContributeFn) => void
): DocsExtensionModule {
  const meta = docsExtensionMetaSchema.parse(metaInput)
  let page: DocsPageComponent | undefined
  const contributions: Record<string, unknown[]> = {}

  function contribute(
    kindOrPoint: "docs-page" | ContributionPoint<unknown>,
    payload: unknown
  ): void {
    if (kindOrPoint === "docs-page") {
      page = payload as DocsPageComponent
      return
    }
    if (isContributionPoint(kindOrPoint)) {
      const bucket = contributions[kindOrPoint.id] ?? []
      bucket.push(payload)
      contributions[kindOrPoint.id] = bucket
    }
  }

  register(contribute)
  return { meta, page, contributions }
}
