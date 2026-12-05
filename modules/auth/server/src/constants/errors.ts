export const AUTH_ERROR_CODES = {
  NOT_IMPLEMENTED: "AUTH_NOT_IMPLEMENTED",
  ORGANIZATION_NOT_FOUND: "AUTH_ORGANIZATION_NOT_FOUND",
  PROJECT_NOT_FOUND: "AUTH_PROJECT_NOT_FOUND",
  WORKSPACE_NOT_FOUND: "AUTH_WORKSPACE_NOT_FOUND",
  MEMBER_NOT_FOUND: "AUTH_MEMBER_NOT_FOUND",
  MEMBERSHIP_NOT_FOUND: "AUTH_MEMBERSHIP_NOT_FOUND",
  MEMBER_ALREADY_EXISTS: "AUTH_MEMBER_ALREADY_EXISTS",
  MEMBERSHIP_ALREADY_EXISTS: "AUTH_MEMBERSHIP_ALREADY_EXISTS",
  FORBIDDEN: "AUTH_FORBIDDEN",
  ORGANIZATION_SLUG_TAKEN: "AUTH_ORGANIZATION_SLUG_TAKEN",
  PERMISSION_GROUP_NOT_FOUND: "AUTH_PERMISSION_GROUP_NOT_FOUND",
  INVALID_INPUT: "AUTH_INVALID_INPUT",
  /** Org must keep at least one admin (sole member cannot demote/remove). */
  LAST_ADMIN: "AUTH_LAST_ADMIN",
} as const

export type AuthErrorCode =
  (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES]

/** Product-facing copy for AUTH_* codes. Keep in sync with apps/console/extensions/organizations/error-messages.ts. */
export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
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
