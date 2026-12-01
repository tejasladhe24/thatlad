import { resolve } from "node:path"

import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

import {
  loadEnv,
  packageRoot,
  requireDatabaseUrl,
} from "./load-env.ts"

async function migrateDatabase(
  label: string,
  url: string,
  migrationsFolder: string
): Promise<void> {
  const client = postgres(url, { max: 1 })
  try {
    const db = drizzle(client)
    await migrate(db, { migrationsFolder })
    console.log(`Migrated ${label}`)
  } finally {
    await client.end({ timeout: 5 })
  }
}

async function main(): Promise<void> {
  loadEnv()

  await migrateDatabase(
    "thatlad_console",
    requireDatabaseUrl("CONSOLE_DATABASE_URL"),
    resolve(packageRoot, "drizzle/console")
  )
  await migrateDatabase(
    "thatlad_app_auth",
    requireDatabaseUrl("APP_AUTH_DATABASE_URL"),
    resolve(packageRoot, "drizzle/app-auth")
  )
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
