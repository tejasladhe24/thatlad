export interface ProjectEnvironment {
  id: string
  organizationId: string
  projectId: string
  name: string
  slug: string
  /** Exact git branch name. */
  branch: string
  createdAt: string
  updatedAt: string
}

export interface EnvironmentsClientOptions {
  platformUrl: string
  projectToken?: string
  consoleSessionToken?: string
  cookie?: string
}

export interface CreateEnvironmentInput {
  organizationId: string
  projectId: string
  name: string
  slug?: string
  branch: string
}

export interface UpdateEnvironmentInput {
  id: string
  name?: string
  slug?: string
  branch?: string
}
