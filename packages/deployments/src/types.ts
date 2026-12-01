export type DeployAdapterId =
  "cloudflare" | "aws-ecs" | "gcp-cloud-run" | "kubernetes"

export type DeploymentStatus =
  "pending" | "building" | "releasing" | "running" | "failed" | "rolled_back"

export interface Deployment {
  id: string
  projectId: string
  adapter: DeployAdapterId
  status: DeploymentStatus
  imageDigest: string | null
  url: string | null
  createdAt: string
  updatedAt: string
}

export interface DeploymentsClientOptions {
  platformUrl: string
  projectToken: string
}
