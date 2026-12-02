export interface DatabaseConnectionRef {
  id: string
  projectId: string
  label: string
  /** Opaque vault reference — never the raw URL */
  connectionRef: string
  engine: "postgres"
  createdAt: string
}

export interface DatabaseClientOptions {
  platformUrl: string
  /** Project API token for Plane B / runtime calls */
  projectToken?: string
  /** Console session token for Plane A calls (Bearer override) */
  consoleSessionToken?: string
  /** Cookie header for Node smokes / non-browser callers */
  cookie?: string
}

export interface RegisterConnectionInput {
  projectId: string
  label: string
  /** One-time plaintext URL — vaulted server-side; never echoed on list/get */
  connectionUrl: string
  engine?: "postgres"
}

export interface ResolvedConnectionUrl {
  connectionUrl: string
}
