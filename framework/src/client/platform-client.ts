export interface OrganizationDto {
  id: string
  name: string
  slug: string
  createdAt: string
}

export interface ProjectDto {
  id: string
  organizationId: string
  name: string
  slug: string
  modules: string[]
  createdAt: string
}

export class PlatformClient {
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        accept: "application/json",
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

  listOrganizations(): Promise<{ items: OrganizationDto[] }> {
    return this.request("/api/platform/organizations")
  }

  createOrganization(input: {
    name: string
    ownerConsoleUserId: string
  }): Promise<OrganizationDto> {
    return this.request("/api/platform/organizations", {
      method: "POST",
      body: JSON.stringify(input),
    })
  }

  listProjects(organizationId: string): Promise<{ items: ProjectDto[] }> {
    return this.request(
      `/api/platform/organizations/${organizationId}/projects`
    )
  }

  createProject(input: {
    organizationId: string
    name: string
    modules?: string[]
  }): Promise<ProjectDto> {
    return this.request(
      `/api/platform/organizations/${input.organizationId}/projects`,
      {
        method: "POST",
        body: JSON.stringify({
          name: input.name,
          modules: input.modules,
        }),
      }
    )
  }

  setProjectModules(projectId: string, modules: string[]): Promise<ProjectDto> {
    return this.request(`/api/platform/projects/${projectId}/modules`, {
      method: "PUT",
      body: JSON.stringify({ modules }),
    })
  }
}
