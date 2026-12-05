import type { ProjectEnvironment } from "@thatlad/environments"

export function environmentLabel(
  environmentId: string,
  byId: Map<string, ProjectEnvironment>
): string {
  const match = byId.get(environmentId)
  return match?.name ?? environmentId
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
