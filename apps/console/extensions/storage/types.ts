/**
 * Cloud-link providers (Organization Cloud link → Project 1:1 bind).
 * After tickets 34/35, store provider is derived from the connected
 * Project’s Cloud link — never chosen per store in the UI.
 */
export type StorageCloudProvider = "cloudflare" | "aws" | "gcp"

export type StorageStoreStatus = "ready" | "pending"

export type StorageStore = {
  id: string
  name: string
  status: StorageStoreStatus
  createdAt: string
  connectedProjectIds: string[]
  connectedProjectNames: string[]
  /** Always null until Cloud link bind wires provider from the Project. */
  provider: StorageCloudProvider | null
}

export type CreateStorageStoreInput = {
  name: string
}
