export type DeployAdapterId =
  "cloudflare" | "aws-ecs" | "gcp-cloud-run" | "kubernetes"

export interface ReleaseRequest {
  projectId: string
  imageDigest: string
  environment: Record<string, string>
}

export interface ReleaseResult {
  deploymentId: string
  url: string | null
  status: "releasing" | "running" | "failed"
}

export interface IDeployAdapter {
  readonly id: DeployAdapterId
  release(request: ReleaseRequest): Promise<ReleaseResult>
}
