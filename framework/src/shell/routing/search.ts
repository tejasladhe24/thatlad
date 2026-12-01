/**
 * String-only search codec for the Shell router.
 * Avoids TanStack's default JSON search codec rewriting opaque string values.
 */
export type SearchRecord = Record<string, string>

/** Parse `?a=1&b=2` (leading `?` optional) into a string record. */
export function parseSearchString(search: string): SearchRecord {
  const raw = search.startsWith("?") ? search.slice(1) : search
  const out: SearchRecord = {}
  for (const [key, value] of new URLSearchParams(raw)) {
    out[key] = value
  }
  return out
}

/**
 * Serialize a record to `?a=1&b=2`. Empty / nullish values are dropped;
 * returns `''` when nothing remains.
 */
export function stringifySearchRecord(search: Record<string, unknown>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search)) {
    if (value === undefined || value === null || value === "") continue
    params.set(key, String(value))
  }
  const out = params.toString()
  return out ? `?${out}` : ""
}
