import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const repoRoot = resolve(packageRoot, "../..")

export const DATABASE_URL_NAMES = [
  "CONSOLE_DATABASE_URL",
  "APP_AUTH_DATABASE_URL",
] as const

export type DatabaseUrlName = (typeof DATABASE_URL_NAMES)[number]

function parseEnvFile(path: string): Record<string, string> {
  if (!existsSync(path)) {
    return {}
  }

  const values: Record<string, string> = {}
  for (const rawLine of readFileSync(path, "utf8").split("\n")) {
    const line = rawLine.trim()
    if (!line || line.startsWith("#")) {
      continue
    }
    const eq = line.indexOf("=")
    if (eq <= 0) {
      continue
    }
    const key = line.slice(0, eq).trim()
    let value = line.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    values[key] = value
  }
  return values
}

/** Load repo-root `.env` then `.env.local` without overriding existing process.env. */
export function loadPlatformEnv(): void {
  const fromFiles = {
    ...parseEnvFile(resolve(repoRoot, ".env")),
    ...parseEnvFile(resolve(repoRoot, ".env.local")),
  }
  for (const [key, value] of Object.entries(fromFiles)) {
    if (process.env[key] === undefined) {
      process.env[key] = value
    }
  }
}

export function requireDatabaseUrl(name: DatabaseUrlName): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env.local (or export the var). Use CONSOLE_DATABASE_URL / APP_AUTH_DATABASE_URL — not PLATFORM_DATABASE_URL.`
    )
  }
  return value
}

export { packageRoot }
