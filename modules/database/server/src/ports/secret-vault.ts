/** Consuming-layer port — vault concretes are wired only in composition roots. */
export interface ISecretVault {
  storeSecret(secret: string): Promise<string>
  resolveSecret(ref: string): Promise<string | null>
}
