import { ORG_ROLES, WORKSPACE_ROLES } from "@thatlad/config"
import { z } from "zod"

const orgRoleSchema = z.enum(ORG_ROLES)
const workspaceRoleSchema = z.enum(WORKSPACE_ROLES)

export const inviteMemberBodySchema = z.object({
  consoleUserId: z.string().min(1),
  role: orgRoleSchema,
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

export function zodErrorMessage(error: z.ZodError): string {
  return error.issues.map((issue) => issue.message).join("; ") || "invalid body"
}
