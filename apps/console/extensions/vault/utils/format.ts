import type { VaultEnvironment } from "../types"

export const ENVIRONMENT_LABEL: Record<VaultEnvironment, string> = {
  production: "Production",
  preview: "Preview",
  development: "Development",
}

export function formatVaultUpdatedAt(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "Unknown"
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

/** Masked secret preview — never the full value. */
export function formatVaultValueMask(valueSuffix: string): string {
  return valueSuffix ? `***...${valueSuffix}` : "***..."
}
