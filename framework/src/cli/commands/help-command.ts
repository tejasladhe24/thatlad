import { CLI_HELP } from "../constants.ts"
import type { ICliCommand, ICliWriter } from "../ports.ts"

export class HelpCommand implements ICliCommand {
  readonly name = "help"

  constructor(private readonly writer: ICliWriter) {}

  async run(_args: string[]): Promise<number> {
    this.writer.info(CLI_HELP)
    return 0
  }
}
