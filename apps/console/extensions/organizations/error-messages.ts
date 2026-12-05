/**
 * Product-facing copy for AUTH_* API codes.
 * Keep in sync with modules/auth/server/src/constants/errors.ts.
 */
export const authErrorMessages: Record<string, string> = {
  AUTH_NOT_IMPLEMENTED: "This isn’t available yet.",
  AUTH_ORGANIZATION_NOT_FOUND: "That Organization couldn’t be found.",
  AUTH_PROJECT_NOT_FOUND: "That Project couldn’t be found.",
  AUTH_WORKSPACE_NOT_FOUND: "That Workspace couldn’t be found.",
  AUTH_MEMBER_NOT_FOUND: "That member couldn’t be found.",
  AUTH_MEMBERSHIP_NOT_FOUND: "That membership couldn’t be found.",
  AUTH_MEMBER_ALREADY_EXISTS: "They’re already a member of this Organization.",
  AUTH_MEMBERSHIP_ALREADY_EXISTS: "They’re already a member of this Workspace.",
  AUTH_FORBIDDEN: "You don’t have permission to do that.",
  AUTH_ORGANIZATION_SLUG_TAKEN:
    "An Organization with that name already exists. Try a different name.",
  AUTH_PERMISSION_GROUP_NOT_FOUND: "That permission group couldn’t be found.",
  AUTH_INVALID_INPUT: "Check your input and try again.",
  AUTH_LAST_ADMIN:
    "Organizations need at least one admin. Promote someone else first.",
}
