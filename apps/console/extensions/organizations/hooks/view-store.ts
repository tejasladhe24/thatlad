import { useSyncExternalStore } from "react"

export type OrganizationsView = "all" | "members"

let view: OrganizationsView = "all"
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) {
    listener()
  }
}

export function getOrganizationsView(): OrganizationsView {
  return view
}

export function setOrganizationsView(next: OrganizationsView): void {
  if (view === next) return
  view = next
  emit()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useOrganizationsView(): OrganizationsView {
  return useSyncExternalStore(
    subscribe,
    getOrganizationsView,
    getOrganizationsView
  )
}
