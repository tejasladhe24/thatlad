import { VaultEntryResponse } from "./vault-entry-response"

export type VaultEntryListBody = {
  items: ReturnType<VaultEntryResponse["toJSON"]>[]
}

/** List payload for `GET /api/platform/vault/entries`. */
export class VaultEntryListResponse {
  constructor(readonly items: VaultEntryResponse[]) {}

  static fromEntries(entries: VaultEntryResponse[]): VaultEntryListResponse {
    return new VaultEntryListResponse(entries)
  }

  static parse(data: unknown): VaultEntryListResponse {
    if (
      data === null ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      !Array.isArray((data as { items?: unknown }).items)
    ) {
      throw new Error("Invalid vault entry list response")
    }
    const items = (data as { items: unknown[] }).items.map((item) =>
      VaultEntryResponse.parse(item)
    )
    return new VaultEntryListResponse(items)
  }

  toJSON(): VaultEntryListBody {
    return {
      items: this.items.map((item) => item.toJSON()),
    }
  }
}
