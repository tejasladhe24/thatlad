import { ORG_ROLES, WORKSPACE_ROLES } from "@thatlad/config"
import { VAULT_SECRET_MIN_LENGTH } from "@thatlad/vault"
import { z } from "zod"

const orgRoleSchema = z.enum(ORG_ROLES)
const workspaceRoleSchema = z.enum(WORKSPACE_ROLES)

export const inviteMemberBodySchema = z.object({
  consoleUserId: z.string().min(1),
  role: orgRoleSchema,
})

export const createPermissionGroupBodySchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
})

export const updatePermissionGroupBodySchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().nullable().optional(),
})

export const replacePermissionGroupPermissionsBodySchema = z.object({
  permissions: z.array(z.string().trim().min(1)),
})

export const permissionGroupMemberBodySchema = z.object({
  consoleUserId: z.string().trim().min(1),
})

export const checkPermissionBodySchema = z.object({
  permission: z.string().trim().min(1),
})

export const updateMemberRoleBodySchema = z.object({
  role: orgRoleSchema,
})

export const createWorkspaceBodySchema = z.object({
  name: z.string().min(1),
  adminUserId: z.string().min(1),
  role: workspaceRoleSchema.optional(),
})

export const updateWorkspaceBodySchema = z.object({
  name: z.string().min(1),
})

export const addMembershipBodySchema = z.object({
  userId: z.string().min(1),
  role: workspaceRoleSchema,
})

export const updateMembershipRoleBodySchema = z.object({
  role: workspaceRoleSchema,
})

export const registerConnectionBodySchema = z.object({
  label: z.string().trim().min(1),
  connectionUrl: z.string().trim().min(1),
  engine: z.literal("postgres").optional(),
})

/** Environment ids from the Environments extension (not a fixed enum). */
const vaultEnvironmentIdSchema = z.string().trim().min(1)

export const createVaultEntryBodySchema = z.object({
  organizationId: z.string().trim().min(1),
  projectId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  environments: z.array(vaultEnvironmentIdSchema).min(1),
  value: z.string().min(VAULT_SECRET_MIN_LENGTH),
})

export const updateVaultEntryBodySchema = z.object({
  name: z.string().trim().min(1).optional(),
  environments: z.array(vaultEnvironmentIdSchema).min(1).optional(),
  value: z.string().min(VAULT_SECRET_MIN_LENGTH).optional(),
})

export const createEnvironmentBodySchema = z.object({
  organizationId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  slug: z.string().trim().min(1).optional(),
  branch: z.string().trim().min(1),
})

export const updateEnvironmentBodySchema = z.object({
  name: z.string().trim().min(1).optional(),
  slug: z.string().trim().min(1).optional(),
  branch: z.string().trim().min(1).optional(),
})

export const seedEnvironmentsBodySchema = z.object({
  organizationId: z.string().trim().min(1),
})

const vaultBackendIdSchema = z.enum([
  "file",
  "aws-secrets-manager",
  "gcp-secret-manager",
  "cloudflare-secrets",
  "hashicorp-vault",
])

export const createProjectVaultBodySchema = z.object({
  organizationId: z.string().trim().min(1),
  backendId: vaultBackendIdSchema,
  backendConfig: z.record(z.string(), z.unknown()).optional(),
})

export const migrateProjectVaultBodySchema = z.object({
  backendId: vaultBackendIdSchema,
  backendConfig: z.record(z.string(), z.unknown()).optional(),
})

export function zodErrorMessage(error: z.ZodError): string {
  return error.issues.map((issue) => issue.message).join("; ") || "invalid body"
}
