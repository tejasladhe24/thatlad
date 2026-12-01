import { DeploymentController } from "./controller/deployment-controller"
import { StubCloudflareAdapter } from "./dao/stub-cloudflare-adapter"
import { DeploymentManager } from "./manager/deployment-manager"
import { DeploymentService } from "./service/deployment-service"

export function createDeploymentsModule() {
  const adapter = new StubCloudflareAdapter()
  const deploymentService = new DeploymentService(adapter)
  const manager = new DeploymentManager(deploymentService)
  const controller = new DeploymentController(manager)
  return { controller, manager }
}
