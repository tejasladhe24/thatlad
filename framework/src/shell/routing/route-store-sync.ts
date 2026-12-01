import type { RouterHistory } from "@tanstack/react-router"

import { SHELL_HOME_VIEW } from "../builtins.ts"
import type { IShellStore } from "../ports.ts"
import {
  targetFromLocation,
  targetHref,
  targetsEqual,
  type RouteTarget,
} from "./view-paths.ts"

/** Slice of TanStack history the controller needs (fakeable in tests). */
export type RouteHistory = Pick<
  RouterHistory,
  "location" | "push" | "replace" | "subscribe"
>

export type RouteStoreSync = {
  /**
   * One-time startup reconcile. Call before the first render so the Shell
   * never paints the wrong view: deep link → store follows URL.
   */
  bootstrap: () => void
  /** Apply the current URL to the store (idempotent). */
  applyLocation: () => void
  /** Subscribe both directions; returns an unsubscribe function. */
  start: () => () => void
}

function currentUrlTarget(history: RouteHistory): RouteTarget | null {
  return targetFromLocation(history.location.pathname, history.location.search)
}

/** Store → target. */
export function storeTarget(store: IShellStore): RouteTarget {
  const id = store.getSnapshot().activeViewId ?? SHELL_HOME_VIEW
  return { view: id }
}

/**
 * Keeps the browser URL and the Shell store (`activeViewId`) in sync.
 * The store stays the source of truth for rendering; the URL is the
 * shareable address.
 */
export function createRouteStoreSync(
  history: RouteHistory,
  store: IShellStore
): RouteStoreSync {
  let syncing = false

  function guarded(fn: () => void): void {
    const wasSyncing = syncing
    syncing = true
    try {
      fn()
    } finally {
      syncing = wasSyncing
    }
  }

  function applyLocation(): void {
    const url = currentUrlTarget(history)
    if (!url) return

    guarded(() => {
      const state = store.getSnapshot()
      if (state.activeViewId !== url.view) {
        store.setActiveViewId(url.view)
      }
    })
  }

  function applyStore(): void {
    if (syncing) return
    const url = currentUrlTarget(history)
    if (!url) return
    const target = storeTarget(store)
    if (targetsEqual(url, target)) return
    guarded(() => {
      const href = targetHref(target)
      if (url.view === target.view) history.replace(href)
      else history.push(href)
    })
  }

  return {
    bootstrap() {
      if (!currentUrlTarget(history)) return
      applyLocation()
    },
    applyLocation,
    start() {
      const unsubscribeHistory = history.subscribe(() => {
        if (syncing) return
        applyLocation()
      })
      const unsubscribeStore = store.subscribe(() => applyStore())
      return () => {
        unsubscribeHistory()
        unsubscribeStore()
      }
    },
  }
}
