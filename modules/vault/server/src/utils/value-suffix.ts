/** Last up to 4 characters for masked UI — never the full secret. */
export function vaultValueSuffix(value: string): string {
  if (value.length === 0) return ""
  return value.slice(-Math.min(4, value.length))
}
