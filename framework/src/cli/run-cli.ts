import { CommandRegistry } from "./command-registry.ts"
import { CLI_NAME } from "./constants.ts"
import type { ICliWriter } from "./ports.ts"
import { StdCliWriter } from "./writer.ts"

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
