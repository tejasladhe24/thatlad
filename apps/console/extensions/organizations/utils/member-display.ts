import type { OrganizationMember } from "@thatlad/framework/client"

/** Prefer ConsoleUser name, then email, then id. */
export function memberDisplayName(member: OrganizationMember): string {
  const name = member.name?.trim()
  if (name) return name
  const email = member.email?.trim()
  if (email) return email
  return member.consoleUserId
}

/**
 * Primary line label: name when present, otherwise email, otherwise id.
 * Pair with email on a second line only when it differs from this label.
 */
export function memberPrimaryLabel(member: OrganizationMember): string {
  const name = member.name?.trim()
  if (name) return name
  const email = member.email?.trim()
  if (email) return email
  return member.consoleUserId
}

export function memberSortKey(member: OrganizationMember): string {
  return memberDisplayName(member).toLowerCase()
}
