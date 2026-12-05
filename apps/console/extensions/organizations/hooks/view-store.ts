import { useSyncExternalStore } from "react"

export type OrganizationsView =
  "members" | "permission-groups" | "permission-group-editor"

type OrganizationsViewState = {
  view: OrganizationsView
  editingGroupId: string | null
}

let state: OrganizationsViewState = {
  view: "members",
  editingGroupId: null,
}
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) {
    listener()
  }
}

export function getOrganizationsView(): OrganizationsViewState {
  return state
}

export function setOrganizationsView(view: OrganizationsView): void {
  if (state.view === view && view !== "permission-group-editor") return
  state = {
    view,
    editingGroupId:
      view === "permission-group-editor" ? state.editingGroupId : null,
  }
  emit()
}

export function openPermissionGroupEditor(groupId: string): void {
  state = { view: "permission-group-editor", editingGroupId: groupId }
  emit()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useOrganizationsView(): OrganizationsViewState {
  return useSyncExternalStore(
    subscribe,
    getOrganizationsView,
    getOrganizationsView
  )
}
