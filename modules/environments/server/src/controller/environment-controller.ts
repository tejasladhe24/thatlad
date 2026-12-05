import { ENVIRONMENT_ERROR_CODES } from "../constants/errors"
import type { EnvironmentRecord } from "../ports/environment-dao"
import type { EnvironmentManager } from "../manager/environment-manager"
import {
  EnvironmentBranchTakenError,
  EnvironmentSlugTakenError,
} from "../service/environment-service"

export interface JsonResult {
  status: number
  body: Record<string, unknown>
}

function serializeEnvironment(
  item: EnvironmentRecord
): Record<string, unknown> {
  return {
    id: item.id,
    organizationId: item.organizationId,
    projectId: item.projectId,
    name: item.name,
    slug: item.slug,
    branch: item.branch,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }
}

export class EnvironmentController {
  constructor(private readonly environmentManager: EnvironmentManager) {}

  async listByProject(projectId: string): Promise<JsonResult> {
    const items = await this.environmentManager.listByProjectId(projectId)
    return {
      status: 200,
      body: { items: items.map(serializeEnvironment) },
    }
  }

  async listByOrganization(organizationId: string): Promise<JsonResult> {
    const items =
      await this.environmentManager.listByOrganizationId(organizationId)
    return {
      status: 200,
      body: { items: items.map(serializeEnvironment) },
    }
  }

  async getEnvironment(environmentId: string): Promise<JsonResult> {
    const item = await this.environmentManager.getEnvironment(environmentId)
    if (!item) {
      return {
        status: 404,
        body: { error: ENVIRONMENT_ERROR_CODES.NOT_FOUND },
      }
    }
    return { status: 200, body: serializeEnvironment(item) }
  }

  async createEnvironment(input: {
    organizationId?: string
    projectId?: string
    name?: string
    slug?: string
    branch?: string
  }): Promise<JsonResult> {
    if (
      !input.organizationId?.trim() ||
      !input.projectId?.trim() ||
      !input.name?.trim() ||
      !input.branch?.trim()
    ) {
      return {
        status: 400,
        body: { error: ENVIRONMENT_ERROR_CODES.INVALID_INPUT },
      }
    }

    try {
      const item = await this.environmentManager.create({
        organizationId: input.organizationId.trim(),
        projectId: input.projectId.trim(),
        name: input.name.trim(),
        slug: input.slug?.trim(),
        branch: input.branch.trim(),
      })
      return { status: 201, body: serializeEnvironment(item) }
    } catch (error) {
      return this.mapWriteError(error)
    }
  }

  async updateEnvironment(
    environmentId: string,
    input: {
      name?: string
      slug?: string
      branch?: string
    }
  ): Promise<JsonResult> {
    try {
      const item = await this.environmentManager.update({
        id: environmentId,
        name: input.name,
        slug: input.slug,
        branch: input.branch,
      })
      if (!item) {
        return {
          status: 404,
          body: { error: ENVIRONMENT_ERROR_CODES.NOT_FOUND },
        }
      }
      return { status: 200, body: serializeEnvironment(item) }
    } catch (error) {
      return this.mapWriteError(error)
    }
  }

  async deleteEnvironment(environmentId: string): Promise<JsonResult> {
    const deleted = await this.environmentManager.delete(environmentId)
    if (!deleted) {
      return {
        status: 404,
        body: { error: ENVIRONMENT_ERROR_CODES.NOT_FOUND },
      }
    }
    return { status: 200, body: { ok: true } }
  }

  async seedDefaults(input: {
    organizationId?: string
    projectId?: string
  }): Promise<JsonResult> {
    if (!input.organizationId?.trim() || !input.projectId?.trim()) {
      return {
        status: 400,
        body: { error: ENVIRONMENT_ERROR_CODES.INVALID_INPUT },
      }
    }
    const items = await this.environmentManager.seedDefaults({
      organizationId: input.organizationId.trim(),
      projectId: input.projectId.trim(),
    })
    return {
      status: 200,
      body: { items: items.map(serializeEnvironment) },
    }
  }

  private mapWriteError(error: unknown): JsonResult {
    if (error instanceof EnvironmentSlugTakenError) {
      return {
        status: 409,
        body: { error: ENVIRONMENT_ERROR_CODES.SLUG_TAKEN },
      }
    }
    if (error instanceof EnvironmentBranchTakenError) {
      return {
        status: 409,
        body: { error: ENVIRONMENT_ERROR_CODES.BRANCH_TAKEN },
      }
    }
    if (error instanceof Error && error.message === "INVALID_INPUT") {
      return {
        status: 400,
        body: { error: ENVIRONMENT_ERROR_CODES.INVALID_INPUT },
      }
    }
    throw error
  }
}
