import type { Deployment, DeploymentsClientOptions } from "./types.ts"

export interface IDeploymentsClient {
  getDeployment(deploymentId: string): Promise<Deployment>
  listDeployments(projectId: string): Promise<Deployment[]>
}

export class DeploymentsClient implements IDeploymentsClient {
  private readonly platformUrl: string
  private readonly projectToken: string

  constructor(options: DeploymentsClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
  }

  async getDeployment(_deploymentId: string): Promise<Deployment> {
    throw new Error(
      "DeploymentsClient.getDeployment: platform API not implemented yet"
    )
  }

  async listDeployments(_projectId: string): Promise<Deployment[]> {
    throw new Error(
      "DeploymentsClient.listDeployments: platform API not implemented yet"
    )
  }

  protected authHeaders(): Record<string, string> {
    return {
      accept: "application/json",
      authorization: `Bearer ${this.projectToken}`,
    }
  }

  protected url(path: string): string {
    return `${this.platformUrl}${path.startsWith("/") ? path : `/${path}`}`
  }
}
