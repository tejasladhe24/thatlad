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
  projectToken: string
}
