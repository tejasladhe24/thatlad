export const THATLAD_CONFIG_FILENAME = "thatlad.json" as const

export const DEFAULT_PLATFORM_URL = "http://127.0.0.1:8787" as const

export const MODULE_IDS = [
  "auth",
  "database",
  "deployments",
  "vault",
  "storage",
  "observability",
  "workflows",
  "ai-gateway",
  "sandboxes",
  "drives",
  "audit",
  "analytics",
  "connectors",
  "logs",
] as const

export type ModuleId = (typeof MODULE_IDS)[number]

export const V1_MODULE_IDS = ["auth", "database", "deployments"] as const

export type V1ModuleId = (typeof V1_MODULE_IDS)[number]

export const ORG_ROLES = ["member", "admin"] as const

export type OrgRole = (typeof ORG_ROLES)[number]

export const WORKSPACE_ROLES = ["workspace_admin", "workspace_member"] as const

export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number]

/** Plane A console permission catalog (`resource.action`). */
export const CONSOLE_PERMISSIONS = [
  "projects.read",
  "projects.write",
  "deployments.read",
  "deployments.write",
  "environments.read",
  "environments.write",
  "vault.read",
  "vault.write",
  "storage.read",
  "storage.write",
  "members.read",
  "members.write",
  "modules.read",
  "modules.write",
  "database.read",
  "database.write",
  "permission_groups.read",
  "permission_groups.write",
] as const

export type ConsolePermission = (typeof CONSOLE_PERMISSIONS)[number]

/** Baseline OrgRole `member` defaults — reads only; writes come from groups. */
export const MEMBER_DEFAULT_PERMISSIONS = CONSOLE_PERMISSIONS.filter(
  (permission) => permission.endsWith(".read")
)

export const PERMISSION_WILDCARD = "*" as const
