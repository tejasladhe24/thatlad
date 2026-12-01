import { CommandRegistry } from "./command-registry"
import { CLI_NAME } from "./constants"
import type { ICliWriter } from "./ports"
import { StdCliWriter } from "./writer"

export async function runCli(
  argv: string[],
  writer: ICliWriter = new StdCliWriter()
): Promise<number> {
  const [commandName = "help", ...args] = argv
  const registry = new CommandRegistry(writer)
  const command = registry.get(commandName)

  if (!command) {
    writer.error(`Unknown command: ${commandName}`)
    writer.info(`Run \`${CLI_NAME} help\` for usage.`)
    return 1
  }

  return command.run(args)
}
