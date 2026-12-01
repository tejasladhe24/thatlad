import { AUTH_ERROR_CODES } from "../constants/errors.ts"
import type { AuthManager } from "../manager/auth-manager.ts"

export interface JsonResult {
  status: number
  body: Record<string, unknown>
}

function serializeProject(project: {
  id: string
  organizationId: string
  name: string
  slug: string
  modules: string[]
  createdAt: Date
}): Record<string, unknown> {
  return {
    id: project.id,
    organizationId: project.organizationId,
    name: project.name,
    slug: project.slug,
    modules: project.modules,
    createdAt: project.createdAt.toISOString(),
  }
}

/**
 * Transport adapter — no business logic.
 */
export class AuthController {
  constructor(private readonly authManager: AuthManager) {}

  async listOrganizations(): Promise<JsonResult> {
    const items = await this.authManager.listOrganizations()
    return {
      status: 200,
      body: {
        items: items.map((organization) => ({
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
          createdAt: organization.createdAt.toISOString(),
        })),
      },
    }
  }

  async createOrganization(body: {
    name?: string
    ownerConsoleUserId?: string
  }): Promise<JsonResult> {
    if (!body.name || !body.ownerConsoleUserId) {
      return {
        status: 400,
        body: { error: "name and ownerConsoleUserId are required" },
      }
    }

    const organization = await this.authManager.createOrganization({
      name: body.name,
      ownerConsoleUserId: body.ownerConsoleUserId,
    })

    return {
      status: 201,
      body: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        createdAt: organization.createdAt.toISOString(),
      },
    }
  }

  async getOrganization(organizationId: string): Promise<JsonResult> {
    const organization = await this.authManager.getOrganization(organizationId)
    if (!organization) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }

    return {
      status: 200,
      body: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        createdAt: organization.createdAt.toISOString(),
      },
    }
  }

  async createProject(body: {
    organizationId?: string
    name?: string
    modules?: string[]
  }): Promise<JsonResult> {
    if (!body.organizationId || !body.name) {
      return {
        status: 400,
        body: { error: "organizationId and name are required" },
      }
    }

    const organization = await this.authManager.getOrganization(
      body.organizationId
    )
    if (!organization) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.ORGANIZATION_NOT_FOUND },
      }
    }

    const project = await this.authManager.createProject({
      organizationId: body.organizationId,
      name: body.name,
      modules: body.modules,
    })

    return { status: 201, body: serializeProject(project) }
  }

  async listProjects(organizationId: string): Promise<JsonResult> {
    const items = await this.authManager.listProjects(organizationId)
    return {
      status: 200,
      body: { items: items.map(serializeProject) },
    }
  }

  async setProjectModules(
    projectId: string,
    body: { modules?: string[] }
  ): Promise<JsonResult> {
    if (!Array.isArray(body.modules)) {
      return { status: 400, body: { error: "modules array is required" } }
    }

    const project = await this.authManager.setProjectModules(
      projectId,
      body.modules
    )
    if (!project) {
      return {
        status: 404,
        body: { error: AUTH_ERROR_CODES.PROJECT_NOT_FOUND },
      }
    }

    return { status: 200, body: serializeProject(project) }
  }

  async createWorkspace(body: {
    projectId?: string
    name?: string
    adminUserId?: string
  }): Promise<JsonResult> {
    if (!body.projectId || !body.name || !body.adminUserId) {
      return {
        status: 400,
        body: { error: "projectId, name, and adminUserId are required" },
      }
    }

    const workspace = await this.authManager.createWorkspace({
      projectId: body.projectId,
      name: body.name,
      adminUserId: body.adminUserId,
    })

    return {
      status: 201,
      body: {
        id: workspace.id,
        projectId: workspace.projectId,
        name: workspace.name,
        slug: workspace.slug,
        createdAt: workspace.createdAt.toISOString(),
      },
    }
  }

  async listWorkspaces(projectId: string): Promise<JsonResult> {
    const workspaces = await this.authManager.listWorkspaces(projectId)
    return {
      status: 200,
      body: {
        items: workspaces.map((workspace) => ({
          id: workspace.id,
          projectId: workspace.projectId,
          name: workspace.name,
          slug: workspace.slug,
          createdAt: workspace.createdAt.toISOString(),
        })),
      },
    }
  }
}
