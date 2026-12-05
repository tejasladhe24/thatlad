import type { StorageCloudProvider } from "../types"

/** Object-store product label derived from Cloud link provider. */
export const PROVIDER_STORE_LABEL: Record<StorageCloudProvider, string> = {
  cloudflare: "R2",
  aws: "S3",
  gcp: "GCS",
}

export function storageProviderLabel(
  provider: StorageCloudProvider | null
): string {
  if (!provider) return "—"
  return PROVIDER_STORE_LABEL[provider]
}
