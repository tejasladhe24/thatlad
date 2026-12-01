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

export const ORG_ROLES = ["owner", "admin", "developer"] as const

export type OrgRole = (typeof ORG_ROLES)[number]

export const WORKSPACE_ROLES = ["workspace_admin", "workspace_member"] as const

export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number]
