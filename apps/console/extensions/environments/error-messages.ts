/**
 * Product-facing copy for ENVIRONMENT_* API codes.
 * Keep in sync with modules/environments/server/src/constants/errors.ts.
 */
export const environmentErrorMessages: Record<string, string> = {
  ENVIRONMENT_NOT_FOUND: "That environment couldn’t be found.",
  ENVIRONMENT_INVALID_INPUT: "Check your input and try again.",
  ENVIRONMENT_SLUG_TAKEN:
    "An environment with that name already exists. Try a different name.",
  ENVIRONMENT_BRANCH_TAKEN:
    "That branch is already mapped to another environment.",
}
