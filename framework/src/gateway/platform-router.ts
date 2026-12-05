import type {
  AuthController,
  ConsoleAuthzService,
  ConsoleSession,
  JsonResult,
  PermissionGroupController,
} from "@thatlad/module-auth"
import type { DatabaseController } from "@thatlad/module-database"
import type { EnvironmentController } from "@thatlad/module-environments"
import type { VaultController } from "@thatlad/module-vault"

import { handlePermissionGroupRoutes } from "./permission-group-routes"
import {
  addMembershipBodySchema,
  createEnvironmentBodySchema,
  createWorkspaceBodySchema,
  inviteMemberBodySchema,
  registerConnectionBodySchema,
  seedEnvironmentsBodySchema,
  updateEnvironmentBodySchema,
  updateMemberRoleBodySchema,
  updateMembershipRoleBodySchema,
  updateWorkspaceBodySchema,
  zodErrorMessage,
} from "./platform-schemas"
import { handleVaultRoutes } from "./vault-routes"

async function readJson(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text()
  if (!text) return {}
  return JSON.parse(text) as Record<string, unknown>
}

function jsonResponse(result: JsonResult): Response {
  return Response.json(result.body, { status: result.status })
}

function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 })
}

/**
 * Plane A + Plane B HTTP routes for the console / platform gateway.
 */
export class PlatformRouter {
  constructor(
    private readonly authController: AuthController,
    private readonly databaseController: DatabaseController,
    private readonly vaultController: VaultController,
    private readonly environmentController: EnvironmentController,
    private readonly permissionGroupController: PermissionGroupController,
    private readonly consoleAuthz: ConsoleAuthzService
  ) {}

  async handle(
    req: Request,
    pathname: string,
    session: ConsoleSession
  ): Promise<Response | null> {
    if (!pathname.startsWith("/api/platform")) return null

    const method = req.method.toUpperCase()

    const permissionResponse = await handlePermissionGroupRoutes(
      req,
      method,
      pathname,
      session,
      this.permissionGroupController
    )
    if (permissionResponse) return permissionResponse

    const orgResponse = await this.handleOrganizations(
      req,
      method,
      pathname,
      session
    )
    if (orgResponse) return orgResponse

    const projectResponse = await this.handleProjects(req, method, pathname)
    if (projectResponse) return projectResponse

    const workspaceResponse = await this.handleWorkspaces(req, method, pathname)
    if (workspaceResponse) return workspaceResponse

    const connectionResponse = await this.handleConnections(method, pathname)
    if (connectionResponse) return connectionResponse

    const environmentResponse = await this.handleEnvironments(
      req,
      method,
      pathname
    )
    if (environmentResponse) return environmentResponse

    const vaultResponse = await handleVaultRoutes(
      req,
      method,
      pathname,
      session,
      this.vaultController,
      this.consoleAuthz
    )
    if (vaultResponse) return vaultResponse

    return Response.json({ error: "not_found" }, { status: 404 })
  }

  private async handleOrganizations(
    req: Request,
    method: string,
    pathname: string,
    session: ConsoleSession
  ): Promise<Response | null> {
    if (method === "GET" && pathname === "/api/platform/organizations") {
      return jsonResponse(await this.authController.listOrganizations(session))
    }

    if (method === "POST" && pathname === "/api/platform/organizations") {
      const body = await readJson(req)
      return jsonResponse(
        await this.authController.createOrganization(
          {
            name: typeof body.name === "string" ? body.name : undefined,
          },
          session
        )
      )
    }

    const orgMatch = pathname.match(/^\/api\/platform\/organizations\/([^/]+)$/)
    if (method === "GET" && orgMatch) {
      return jsonResponse(
        await this.authController.getOrganization(session, orgMatch[1]!)
      )
    }

    const orgProjectsMatch = pathname.match(
      /^\/api\/platform\/organizations\/([^/]+)\/projects$/
    )
    if (method === "GET" && orgProjectsMatch) {
      return jsonResponse(
        await this.authController.listProjects(session, orgProjectsMatch[1]!)
      )
    }
    if (method === "POST" && orgProjectsMatch) {
      const body = await readJson(req)
      const created = await this.authController.createProject(session, {
        organizationId: orgProjectsMatch[1],
        name: typeof body.name === "string" ? body.name : undefined,
        modules: Array.isArray(body.modules)
          ? body.modules.filter(
              (item): item is string => typeof item === "string"
            )
          : undefined,
      })
      if (created.status === 201) {
        const projectId =
          typeof created.body.id === "string" ? created.body.id : null
        const organizationId =
          typeof created.body.organizationId === "string"
            ? created.body.organizationId
            : orgProjectsMatch[1]!
        if (projectId) {
          await this.environmentController.seedDefaults({
            organizationId,
            projectId,
          })
        }
      }
      return jsonResponse(created)
    }

    const orgEnvironmentsMatch = pathname.match(
      /^\/api\/platform\/organizations\/([^/]+)\/environments$/
    )
    if (method === "GET" && orgEnvironmentsMatch) {
      const access = await this.authController.getOrganization(
        session,
        orgEnvironmentsMatch[1]!
      )
      if (access.status === 403 || access.status === 404) {
        return jsonResponse(access)
      }
      return jsonResponse(
        await this.environmentController.listByOrganization(
          orgEnvironmentsMatch[1]!
        )
      )
    }

    const orgMembersMatch = pathname.match(
      /^\/api\/platform\/organizations\/([^/]+)\/members$/
    )
    if (method === "GET" && orgMembersMatch) {
      return jsonResponse(
        await this.authController.listMembers(session, orgMembersMatch[1]!)
      )
    }
    if (method === "POST" && orgMembersMatch) {
      const body = await readJson(req)
      const parsed = inviteMemberBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.authController.inviteMember(
          session,
          orgMembersMatch[1]!,
          parsed.data
        )
      )
    }

    const orgMemberMatch = pathname.match(
      /^\/api\/platform\/organizations\/([^/]+)\/members\/([^/]+)$/
    )
    if (method === "PUT" && orgMemberMatch) {
      const body = await readJson(req)
      const parsed = updateMemberRoleBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.authController.updateMemberRole(
          session,
          orgMemberMatch[2]!,
          parsed.data
        )
      )
    }
    if (method === "DELETE" && orgMemberMatch) {
      return jsonResponse(
        await this.authController.removeMember(session, orgMemberMatch[2]!)
      )
    }

    return null
  }

  private async handleProjects(
    req: Request,
    method: string,
    pathname: string
  ): Promise<Response | null> {
    const projectModulesMatch = pathname.match(
      /^\/api\/platform\/projects\/([^/]+)\/modules$/
    )
    if (method === "PUT" && projectModulesMatch) {
      const body = await readJson(req)
      return jsonResponse(
        await this.authController.setProjectModules(projectModulesMatch[1]!, {
          modules: Array.isArray(body.modules)
            ? body.modules.filter(
                (item): item is string => typeof item === "string"
              )
            : undefined,
        })
      )
    }

    const projectWorkspacesMatch = pathname.match(
      /^\/api\/platform\/projects\/([^/]+)\/workspaces$/
    )
    if (method === "GET" && projectWorkspacesMatch) {
      return jsonResponse(
        await this.authController.listWorkspaces(projectWorkspacesMatch[1]!)
      )
    }
    if (method === "POST" && projectWorkspacesMatch) {
      const body = await readJson(req)
      const parsed = createWorkspaceBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.authController.createWorkspace({
          projectId: projectWorkspacesMatch[1],
          name: parsed.data.name,
          adminUserId: parsed.data.adminUserId,
          role: parsed.data.role,
        })
      )
    }

    const projectConnectionsMatch = pathname.match(
      /^\/api\/platform\/projects\/([^/]+)\/connections$/
    )
    if (method === "GET" && projectConnectionsMatch) {
      return jsonResponse(
        await this.databaseController.listConnections(
          projectConnectionsMatch[1]!
        )
      )
    }
    if (method === "POST" && projectConnectionsMatch) {
      const body = await readJson(req)
      const parsed = registerConnectionBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.databaseController.registerConnection({
          projectId: projectConnectionsMatch[1]!,
          label: parsed.data.label,
          connectionUrl: parsed.data.connectionUrl,
          engine: parsed.data.engine,
        })
      )
    }

    const projectEnvSeedMatch = pathname.match(
      /^\/api\/platform\/projects\/([^/]+)\/environments\/seed-defaults$/
    )
    if (method === "POST" && projectEnvSeedMatch) {
      const body = await readJson(req)
      const parsed = seedEnvironmentsBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.environmentController.seedDefaults({
          organizationId: parsed.data.organizationId,
          projectId: projectEnvSeedMatch[1]!,
        })
      )
    }

    const projectEnvironmentsMatch = pathname.match(
      /^\/api\/platform\/projects\/([^/]+)\/environments$/
    )
    if (method === "GET" && projectEnvironmentsMatch) {
      return jsonResponse(
        await this.environmentController.listByProject(
          projectEnvironmentsMatch[1]!
        )
      )
    }
    if (method === "POST" && projectEnvironmentsMatch) {
      const body = await readJson(req)
      const parsed = createEnvironmentBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.environmentController.createEnvironment({
          organizationId: parsed.data.organizationId,
          projectId: projectEnvironmentsMatch[1]!,
          name: parsed.data.name,
          slug: parsed.data.slug,
          branch: parsed.data.branch,
        })
      )
    }

    return null
  }

  private async handleEnvironments(
    req: Request,
    method: string,
    pathname: string
  ): Promise<Response | null> {
    const environmentMatch = pathname.match(
      /^\/api\/platform\/environments\/([^/]+)$/
    )
    if (!environmentMatch) return null

    if (method === "GET") {
      return jsonResponse(
        await this.environmentController.getEnvironment(environmentMatch[1]!)
      )
    }
    if (method === "PATCH") {
      const body = await readJson(req)
      const parsed = updateEnvironmentBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.environmentController.updateEnvironment(
          environmentMatch[1]!,
          parsed.data
        )
      )
    }
    if (method === "DELETE") {
      return jsonResponse(
        await this.environmentController.deleteEnvironment(environmentMatch[1]!)
      )
    }
    return null
  }

  private async handleConnections(
    method: string,
    pathname: string
  ): Promise<Response | null> {
    const connectionSecretMatch = pathname.match(
      /^\/api\/platform\/connections\/([^/]+)\/secret$/
    )
    if (method === "GET" && connectionSecretMatch) {
      return jsonResponse(
        await this.databaseController.resolveConnectionUrl(
          connectionSecretMatch[1]!
        )
      )
    }

    const connectionMatch = pathname.match(
      /^\/api\/platform\/connections\/([^/]+)$/
    )
    if (method === "GET" && connectionMatch) {
      return jsonResponse(
        await this.databaseController.getConnection(connectionMatch[1]!)
      )
    }

    return null
  }

  private async handleWorkspaces(
    req: Request,
    method: string,
    pathname: string
  ): Promise<Response | null> {
    const workspaceMatch = pathname.match(
      /^\/api\/platform\/workspaces\/([^/]+)$/
    )
    if (method === "GET" && workspaceMatch) {
      return jsonResponse(
        await this.authController.getWorkspace(workspaceMatch[1]!)
      )
    }
    if (method === "PUT" && workspaceMatch) {
      const body = await readJson(req)
      const parsed = updateWorkspaceBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.authController.updateWorkspace(
          workspaceMatch[1]!,
          parsed.data
        )
      )
    }
    if (method === "DELETE" && workspaceMatch) {
      return jsonResponse(
        await this.authController.deleteWorkspace(workspaceMatch[1]!)
      )
    }

    const membershipsMatch = pathname.match(
      /^\/api\/platform\/workspaces\/([^/]+)\/memberships$/
    )
    if (method === "GET" && membershipsMatch) {
      return jsonResponse(
        await this.authController.listMemberships(membershipsMatch[1]!)
      )
    }
    if (method === "POST" && membershipsMatch) {
      const body = await readJson(req)
      const parsed = addMembershipBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.authController.addMembership(
          membershipsMatch[1]!,
          parsed.data
        )
      )
    }

    const membershipMatch = pathname.match(
      /^\/api\/platform\/workspaces\/([^/]+)\/memberships\/([^/]+)$/
    )
    if (method === "PUT" && membershipMatch) {
      const body = await readJson(req)
      const parsed = updateMembershipRoleBodySchema.safeParse(body)
      if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
      return jsonResponse(
        await this.authController.updateMembershipRole(
          membershipMatch[2]!,
          parsed.data
        )
      )
    }
    if (method === "DELETE" && membershipMatch) {
      return jsonResponse(
        await this.authController.removeMembership(membershipMatch[2]!)
      )
    }

    return null
  }
}
