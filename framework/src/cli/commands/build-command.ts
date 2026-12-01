import type { ICliCommand, ICliWriter } from "../ports.ts"

export class BuildCommand implements ICliCommand {
  readonly name = "build"

  constructor(private readonly writer: ICliWriter) {}

  async run(_args: string[]): Promise<number> {
    this.writer.info(
      "[stub] thatlad build — OCI/project artifact build lands with deployments (Phase 3)"
    )
    return 0
  }
}
