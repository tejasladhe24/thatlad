import type { StorageStore } from "../types"

import { storageProviderLabel } from "./provider-labels"

export function filterStores(
  stores: StorageStore[],
  query: string
): StorageStore[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return stores
  return stores.filter((store) => {
    const provider = storageProviderLabel(store.provider).toLowerCase()
    return (
      store.name.toLowerCase().includes(needle) ||
      (provider !== "—" && provider.includes(needle)) ||
      store.connectedProjectNames.some((name) =>
        name.toLowerCase().includes(needle)
      )
    )
  })
}
