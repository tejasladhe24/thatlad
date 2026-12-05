export function formatFieldErrors(errors: unknown[]): string {
  return errors
    .map((error) => {
      if (typeof error === "string") return error
      if (
        error &&
        typeof error === "object" &&
        "message" in error &&
        typeof (error as { message: unknown }).message === "string"
      ) {
        return (error as { message: string }).message
      }
      return null
    })
    .filter((message): message is string => Boolean(message))
    .join(", ")
}

/** Show errors after blur or after a submit attempt (not only when touched). */
export function isFieldInvalid(
  meta: { errors: unknown[]; isTouched: boolean },
  submissionAttempts: number
): boolean {
  return (
    meta.errors.length > 0 &&
    (meta.isTouched || submissionAttempts > 0)
  )
}

export function zodFieldErrors(
  issues: { path: PropertyKey[]; message: string }[]
): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "")
    if (key && !fields[key]) fields[key] = issue.message
  }
  return fields
}
