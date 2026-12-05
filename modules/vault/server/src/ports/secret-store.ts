/** Consuming-layer port — vault concretes are wired only in composition roots. */
export interface ISecretStore {
  storeSecret(secret: string): Promise<string>
}
