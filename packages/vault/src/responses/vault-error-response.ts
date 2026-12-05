export type VaultErrorBody = {
  error: string
}

/** Error payload returned by vault HTTP handlers. */
export class VaultErrorResponse {
  constructor(readonly error: string) {}

  static parse(data: unknown): VaultErrorResponse {
    if (
      data === null ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      typeof (data as { error?: unknown }).error !== "string"
    ) {
      throw new Error("Invalid vault error response")
    }
    return new VaultErrorResponse((data as VaultErrorBody).error)
  }

  toJSON(): VaultErrorBody {
    return { error: this.error }
  }
}
