import { DeploymentController } from "./controller/deployment-controller.ts"
import { StubCloudflareAdapter } from "./dao/stub-cloudflare-adapter.ts"
import { DeploymentManager } from "./manager/deployment-manager.ts"
import { DeploymentService } from "./service/deployment-service.ts"

export function createDeploymentsModule() {
  const adapter = new StubCloudflareAdapter()
  const deploymentService = new DeploymentService(adapter)
  const manager = new DeploymentManager(deploymentService)
  const controller = new DeploymentController(manager)
  return { controller, manager }
}
