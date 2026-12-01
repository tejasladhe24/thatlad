import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as appAuthSchema from "./schema/app-auth"
import * as consoleSchema from "./schema/console"
import * as consoleAuthSchema from "./schema/console-auth"

export type ConsoleDb = ReturnType<typeof createConsoleDb>
export type AppAuthDb = ReturnType<typeof createAppAuthDb>

/** Drizzle client for `thatlad_console` (Plane A + control-plane + better-auth). */
export function createConsoleDb(url: string) {
  const client = postgres(url)
  return drizzle(client, {
    schema: { ...consoleSchema, ...consoleAuthSchema },
  })
}

/** Drizzle client for `thatlad_app_auth` (Plane B domain tables). */
export function createAppAuthDb(url: string) {
  const client = postgres(url)
  return drizzle(client, { schema: appAuthSchema })
}
