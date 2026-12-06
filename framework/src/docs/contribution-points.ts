import { defineContributionPoint } from "../extensions/contribution-point"
import type { ReactNode } from "react"

/** Optional header actions in the docs shell top bar. */
export type DocsHeaderAction = {
  id: string
  label: string
  href?: string
  onSelect?: () => void
}

/**
 * Host contribution point: extra actions beside search / theme in the docs header.
 * Page extensions (or the host) can contribute items.
 */
export const docsHeaderActions = defineContributionPoint<DocsHeaderAction>(
  "docs.header-actions"
)

/** Optional callout / banner below the docs header. */
export const docsBanners = defineContributionPoint<ReactNode>("docs.banners")
