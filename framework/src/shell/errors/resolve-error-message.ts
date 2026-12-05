/**
 * Merge contributed error-message maps. Later entries overwrite earlier keys.
 */
export function mergeErrorMessages(
  contributions: ReadonlyArray<Record<string, string>>
): Record<string, string> {
  return Object.assign({}, ...contributions) as Record<string, string>
}

/**
 * Resolve a thrown/API error to product copy using contributed maps.
 * Mapped codes win; plain non-code messages pass through; raw transport
 * failures and unmapped `PREFIX_` codes fall back.
 */
export function resolveErrorMessage(
  error: unknown,
  fallback: string,
  messages: Record<string, string>
): string {
  const code =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : null
  if (code && messages[code]) {
    return messages[code]
  }
  if (
    code &&
    !/^[A-Z][A-Z0-9]*_/.test(code) &&
    !code.startsWith("Request failed:")
  ) {
    return code
  }
  return fallback
}
