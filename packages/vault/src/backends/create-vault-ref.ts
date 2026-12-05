import { randomUUID } from "node:crypto"

export function createVaultRef(): string {
  return `vault_${randomUUID().replace(/-/g, "")}`
}
