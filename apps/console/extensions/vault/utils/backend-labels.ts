import type { VaultBackendId } from "@thatlad/vault"

export const BACKEND_LABEL: Record<VaultBackendId, string> = {
  file: "File",
  "aws-secrets-manager": "AWS Secrets Manager",
  "gcp-secret-manager": "GCP Secret Manager",
  "cloudflare-secrets": "Cloudflare Secrets",
  "hashicorp-vault": "HashiCorp Vault",
}

export const BACKEND_HELPER: Record<VaultBackendId, string> = {
  file: "Encrypted local file storage.",
  "aws-secrets-manager": "Coming soon.",
  "gcp-secret-manager": "Coming soon.",
  "cloudflare-secrets": "Coming soon.",
  "hashicorp-vault": "Coming soon.",
}

export function isReadyBackend(backendId: VaultBackendId): boolean {
  return backendId === "file"
}
