import type {
  IDeployAdapter,
  ReleaseRequest,
  ReleaseResult,
} from "../ports/deploy-adapter.ts"

export class DeploymentService {
  constructor(private readonly adapter: IDeployAdapter) {}

  release(request: ReleaseRequest): Promise<ReleaseResult> {
    return this.adapter.release(request)
  }
}
