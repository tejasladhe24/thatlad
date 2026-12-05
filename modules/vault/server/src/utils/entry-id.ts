import { randomUUID } from "node:crypto"

export function createVaultEntryId(): string {
  return `ventry_${randomUUID().replace(/-/g, "")}`
}
