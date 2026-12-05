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

export function isFieldInvalid(
  meta: { isTouched: boolean; errors: unknown[] },
  submissionAttempts: number
): boolean {
  return meta.errors.length > 0 && (meta.isTouched || submissionAttempts > 0)
}

export function slugifyName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
