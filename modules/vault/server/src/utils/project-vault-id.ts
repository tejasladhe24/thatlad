import { randomUUID } from "node:crypto"

export function createProjectVaultId(): string {
  return `pvault_${randomUUID().replace(/-/g, "")}`
}
