import type { ReleaseRequest, ReleaseResult } from "../ports/deploy-adapter"
import type { DeploymentService } from "../service/deployment-service"

export class DeploymentManager {
  constructor(private readonly deploymentService: DeploymentService) {}

  release(request: ReleaseRequest): Promise<ReleaseResult> {
    return this.deploymentService.release(request)
  }
}
