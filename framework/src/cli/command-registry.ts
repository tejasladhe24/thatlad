import { BuildCommand } from "./commands/build-command.ts"
import { CreateCommand } from "./commands/create-command.ts"
import { DevCommand } from "./commands/dev-command.ts"
import { HelpCommand } from "./commands/help-command.ts"
import { StartCommand } from "./commands/start-command.ts"
import type { ICliCommand, ICliWriter } from "./ports.ts"

export class CommandRegistry {
  private readonly commands: Map<string, ICliCommand>

  constructor(writer: ICliWriter) {
    const list: ICliCommand[] = [
      new HelpCommand(writer),
      new CreateCommand(writer),
      new DevCommand(writer),
      new BuildCommand(writer),
      new StartCommand(writer),
    ]
    this.commands = new Map(list.map((command) => [command.name, command]))
  }

  get(name: string): ICliCommand | undefined {
    return this.commands.get(name)
  }
}
