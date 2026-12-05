import type { EnvironmentRecord } from "../ports/environment-dao"
import type {
  CreateEnvironmentInput,
  EnvironmentService,
  UpdateEnvironmentInput,
} from "../service/environment-service"

export class EnvironmentManager {
  constructor(private readonly environmentService: EnvironmentService) {}

  listByProjectId(projectId: string): Promise<EnvironmentRecord[]> {
    return this.environmentService.listByProjectId(projectId)
  }

  listByOrganizationId(organizationId: string): Promise<EnvironmentRecord[]> {
    return this.environmentService.listByOrganizationId(organizationId)
  }

  getEnvironment(id: string): Promise<EnvironmentRecord | null> {
    return this.environmentService.getEnvironment(id)
  }

  areValidForProject(
    projectId: string,
    environmentIds: string[]
  ): Promise<boolean> {
    return this.environmentService.areValidForProject(projectId, environmentIds)
  }

  create(input: CreateEnvironmentInput): Promise<EnvironmentRecord> {
    return this.environmentService.create(input)
  }

  update(input: UpdateEnvironmentInput): Promise<EnvironmentRecord | null> {
    return this.environmentService.update(input)
  }

  delete(id: string): Promise<boolean> {
    return this.environmentService.delete(id)
  }

  seedDefaults(input: {
    organizationId: string
    projectId: string
  }): Promise<EnvironmentRecord[]> {
    return this.environmentService.seedDefaults(input)
  }
}
