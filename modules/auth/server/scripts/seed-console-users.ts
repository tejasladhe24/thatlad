import { eq } from "drizzle-orm"

import {
  createConsoleDb,
  loadPlatformEnv,
  requireDatabaseUrl,
} from "@thatlad/platform-db"
import { user } from "@thatlad/platform-db/schema"

import { createConsoleAuth } from "../src/console-auth"

const DEFAULT_CONSOLE_ORIGIN = "http://127.0.0.1:5173"
/** Shared local password for seeded console accounts. */
const SEED_PASSWORD = "password123"

const SEED_USERS = [
  {
    email: "admin@example.com",
    name: "Admin",
    password: SEED_PASSWORD,
    /** Platform Super admin for local dogfood. */
    superAdmin: true,
  },
  {
    email: "member@example.com",
    name: "Member",
    password: SEED_PASSWORD,
    superAdmin: false,
  },
] as const

function requireEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env.local (or export the var).`
    )
  }
  return value
}

async function main(): Promise<void> {
  loadPlatformEnv()

  const consoleDb = createConsoleDb(requireDatabaseUrl("CONSOLE_DATABASE_URL"))
  const secret = requireEnv("BETTER_AUTH_SECRET")
  const baseURL = process.env.BETTER_AUTH_URL?.trim() || DEFAULT_CONSOLE_ORIGIN

  const { auth } = createConsoleAuth({
    consoleDb,
    secret,
    baseURL,
  })

  try {
    for (const seed of SEED_USERS) {
      const [existing] = await consoleDb
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, seed.email))
        .limit(1)

      let userId = existing?.id
      if (!userId) {
        const result = await auth.api.signUpEmail({
          body: {
            email: seed.email,
            password: seed.password,
            name: seed.name,
          },
        })
        userId = result.user.id
        console.log(`created ${seed.email} (${userId})`)
      } else {
        console.log(`skip create ${seed.email} (${userId})`)
      }

      await consoleDb
        .update(user)
        .set({ superAdmin: seed.superAdmin })
        .where(eq(user.id, userId))
      if (seed.superAdmin) {
        console.log(`super admin: ${seed.email}`)
      }
    }

    console.log(`password for all seeds: ${SEED_PASSWORD}`)
  } finally {
    await consoleDb.$client.end({ timeout: 5 })
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
