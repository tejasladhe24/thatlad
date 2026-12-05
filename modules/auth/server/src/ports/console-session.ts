/** Plane A ConsoleUser session resolved from better-auth. */
export interface ConsoleSession {
  userId: string
  email: string
  name: string | null
  /** Platform Super admin — crosses all Organizations. */
  superAdmin: boolean
}

/** Port at the consuming layer — gateway resolves session before platform routes. */
export interface IConsoleSessionResolver {
  resolve(request: Request): Promise<ConsoleSession | null>
}
