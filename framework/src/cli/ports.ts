export interface ICliWriter {
  info(message: string): void
  error(message: string): void
}

export interface ICliCommand {
  readonly name: string
  run(args: string[]): Promise<number>
}
