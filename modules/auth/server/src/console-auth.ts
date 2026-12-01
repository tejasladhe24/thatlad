import { betterAuth } from "better-auth"
import { drizzleAdapter } from "@better-auth/drizzle-adapter"

import type { ConsoleDb } from "@thatlad/platform-db"
import {
  account,
  session,
  user,
  verification,
} from "@thatlad/platform-db/schema"

import type {
  ConsoleSession,
  IConsoleSessionResolver,
} from "./ports/console-session"

export interface CreateConsoleAuthOptions {
  consoleDb: ConsoleDb
  secret: string
  /** Public console origin (Vite), e.g. http://127.0.0.1:5173 */
  baseURL: string
  trustedOrigins?: string[]
}

export type ConsoleAuth = ReturnType<typeof createConsoleAuthInstance>

function createConsoleAuthInstance(options: CreateConsoleAuthOptions) {
  return betterAuth({
    database: drizzleAdapter(options.consoleDb, {
      provider: "pg",
      schema: {
        user,
        session,
        account,
        verification,
      },
    }),
    secret: options.secret,
    baseURL: options.baseURL,
    basePath: "/api/auth",
    trustedOrigins: options.trustedOrigins ?? [
      options.baseURL,
      "http://127.0.0.1:5173",
      "http://localhost:5173",
    ],
    emailAndPassword: {
      enabled: true,
    },
  })
}

export class BetterAuthConsoleSessionResolver implements IConsoleSessionResolver {
  constructor(private readonly auth: ConsoleAuth) {}

  async resolve(request: Request): Promise<ConsoleSession | null> {
    const result = await this.auth.api.getSession({
      headers: request.headers,
    })
    if (!result?.user) return null
    return {
      userId: result.user.id,
      email: result.user.email,
      name: result.user.name ?? null,
    }
  }
}

export function createConsoleAuth(options: CreateConsoleAuthOptions): {
  auth: ConsoleAuth
  sessionResolver: IConsoleSessionResolver
  handler: (request: Request) => Promise<Response>
} {
  const auth = createConsoleAuthInstance(options)
  return {
    auth,
    sessionResolver: new BetterAuthConsoleSessionResolver(auth),
    handler: (request) => auth.handler(request),
  }
}
