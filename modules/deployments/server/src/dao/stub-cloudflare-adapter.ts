import type {
  IDeployAdapter,
  ReleaseRequest,
  ReleaseResult,
} from "../ports/deploy-adapter.ts"

/** Cloudflare adapter stub — real OCI release in Phase 3. */
export class StubCloudflareAdapter implements IDeployAdapter {
  readonly id = "cloudflare" as const

  async release(request: ReleaseRequest): Promise<ReleaseResult> {
    return {
      deploymentId: `dep_stub_${request.projectId}`,
      url: null,
      status: "failed",
    }
  }
}
