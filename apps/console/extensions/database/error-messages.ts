/**
 * Product-facing copy for DATABASE_* API codes.
 * Keep in sync with modules/database/server/src/constants/errors.ts.
 */
export const databaseErrorMessages: Record<string, string> = {
  DATABASE_CONNECTION_NOT_FOUND: "That database connection couldn’t be found.",
  DATABASE_INVALID_INPUT: "Check your input and try again.",
}
