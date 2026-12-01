import { BuildCommand } from "./commands/build-command"
import { CreateCommand } from "./commands/create-command"
import { DevCommand } from "./commands/dev-command"
import { HelpCommand } from "./commands/help-command"
import { StartCommand } from "./commands/start-command"
import type { ICliCommand, ICliWriter } from "./ports"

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
