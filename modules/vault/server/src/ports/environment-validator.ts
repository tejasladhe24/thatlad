/** Port for validating Vault entry environment ids against Environments records. */
export interface IEnvironmentValidator {
  areValidForProject(
    projectId: string,
    environmentIds: string[]
  ): Promise<boolean>
}
