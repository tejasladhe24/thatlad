import type { CreateStorageStoreInput, StorageStore } from "./types"

/**
 * Demo/stub boundary for Storage UI.
 *
 * `modules/storage` does not exist yet. Until a list/create API exists,
 * the console reads from this in-memory map only (session-scoped, empty-first).
 *
 * Provider is never user-picked here: after Cloud links (34) and Project bind
 * (35), it will derive from the connected Project’s Cloud link provider.
 * Do not add fake R2/S3 URLs that imply a live object store.
 */

const storesByOrg = new Map<string, StorageStore[]>()

function storesFor(organizationId: string): StorageStore[] {
  let list = storesByOrg.get(organizationId)
  if (!list) {
    list = []
    storesByOrg.set(organizationId, list)
  }
  return list
}

export function listStubStores(organizationId: string): StorageStore[] {
  return [...storesFor(organizationId)]
}

export function createStubStore(
  organizationId: string,
  input: CreateStorageStoreInput
): StorageStore {
  const store: StorageStore = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
    connectedProjectIds: [],
    connectedProjectNames: [],
    provider: null,
  }
  storesFor(organizationId).unshift(store)
  return store
}
