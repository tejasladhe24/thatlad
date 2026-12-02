const storageKey = (userId: string): string =>
  `thatlad.console.activeOrganizationId:${userId}`

export function readStoredOrganizationId(userId: string): string | null {
  try {
    const value = window.localStorage.getItem(storageKey(userId))
    return value && value.trim() ? value : null
  } catch {
    return null
  }
}

export function writeStoredOrganizationId(
  userId: string,
  organizationId: string
): void {
  try {
    window.localStorage.setItem(storageKey(userId), organizationId)
  } catch {
    // ignore quota / private mode
  }
}

export function clearStoredOrganizationId(userId: string): void {
  try {
    window.localStorage.removeItem(storageKey(userId))
  } catch {
    // ignore
  }
}

/** Restore a remembered active Organization, or the sole membership. */
export function resolveActiveOrganizationId(
  userId: string,
  organizationIds: string[]
): string | null {
  if (organizationIds.length === 0) return null
  const stored = readStoredOrganizationId(userId)
  if (stored && organizationIds.includes(stored)) return stored
  if (organizationIds.length === 1) return organizationIds[0] ?? null
  return null
}
