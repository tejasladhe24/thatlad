import type {
  CreateEnvironmentInput,
  EnvironmentsClientOptions,
  ProjectEnvironment,
  UpdateEnvironmentInput,
} from "./types"

export interface IEnvironmentsClient {
  listByProject(projectId: string): Promise<{ items: ProjectEnvironment[] }>
  listByOrganization(
    organizationId: string
  ): Promise<{ items: ProjectEnvironment[] }>
  getEnvironment(environmentId: string): Promise<ProjectEnvironment>
  createEnvironment(input: CreateEnvironmentInput): Promise<ProjectEnvironment>
  updateEnvironment(input: UpdateEnvironmentInput): Promise<ProjectEnvironment>
  deleteEnvironment(environmentId: string): Promise<{ ok: true }>
  seedDefaults(input: {
    organizationId: string
    projectId: string
  }): Promise<{ items: ProjectEnvironment[] }>
}

export class EnvironmentsClient implements IEnvironmentsClient {
  private readonly platformUrl: string
  private readonly projectToken: string | undefined
  private readonly consoleSessionToken: string | undefined
  private readonly cookie: string | undefined

  constructor(options: EnvironmentsClientOptions) {
    this.platformUrl = options.platformUrl.replace(/\/$/, "")
    this.projectToken = options.projectToken
    this.consoleSessionToken = options.consoleSessionToken
    this.cookie = options.cookie
  }

  listByProject(projectId: string): Promise<{ items: ProjectEnvironment[] }> {
    return this.request(`/api/platform/projects/${projectId}/environments`)
  }

  listByOrganization(
    organizationId: string
  ): Promise<{ items: ProjectEnvironment[] }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/environments`
    )
  }

  getEnvironment(environmentId: string): Promise<ProjectEnvironment> {
    return this.request(`/api/platform/environments/${environmentId}`)
  }

  createEnvironment(
    input: CreateEnvironmentInput
  ): Promise<ProjectEnvironment> {
    return this.request(
      `/api/platform/projects/${input.projectId}/environments`,
      {
        method: "POST",
        body: JSON.stringify({
          organizationId: input.organizationId,
          name: input.name,
          slug: input.slug,
          branch: input.branch,
        }),
      }
    )
  }

  updateEnvironment(
    input: UpdateEnvironmentInput
  ): Promise<ProjectEnvironment> {
    return this.request(`/api/platform/environments/${input.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: input.name,
        slug: input.slug,
        branch: input.branch,
      }),
    })
  }

  deleteEnvironment(environmentId: string): Promise<{ ok: true }> {
    return this.request(`/api/platform/environments/${environmentId}`, {
      method: "DELETE",
    })
  }

  seedDefaults(input: {
    organizationId: string
    projectId: string
  }): Promise<{ items: ProjectEnvironment[] }> {
    return this.request(
      `/api/platform/projects/${input.projectId}/environments/seed-defaults`,
      {
        method: "POST",
        body: JSON.stringify({
          organizationId: input.organizationId,
        }),
      }
    )
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(this.url(path), {
      ...init,
      credentials: "include",
      headers: {
        ...this.authHeaders(),
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    })
    const body = (await response.json()) as T & { error?: string }
    if (!response.ok) {
      throw new Error(body.error ?? `Request failed: ${response.status}`)
    }
    return body
  }

  protected authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/json",
    }
    if (this.cookie) {
      headers.cookie = this.cookie
    }
    if (this.consoleSessionToken) {
      headers.authorization = `Bearer ${this.consoleSessionToken}`
    } else if (this.projectToken) {
      headers.authorization = `Bearer ${this.projectToken}`
    }
    return headers
  }

  protected url(path: string): string {
    return `${this.platformUrl}${path.startsWith("/") ? path : `/${path}`}`
  }
}
