import type { DeploymentManager } from "../manager/deployment-manager.ts"

export class DeploymentController {
  constructor(private readonly deploymentManager: DeploymentManager) {}

  async release(body: {
    projectId?: string
    imageDigest?: string
  }): Promise<{ status: number; body: Record<string, unknown> }> {
    if (!body.projectId || !body.imageDigest) {
      return {
        status: 400,
        body: { error: "projectId and imageDigest are required" },
      }
    }

    const result = await this.deploymentManager.release({
      projectId: body.projectId,
      imageDigest: body.imageDigest,
      environment: {},
    })

    return {
      status: result.status === "failed" ? 501 : 202,
      body: { ...result },
    }
  }
}
