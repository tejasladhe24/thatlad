import { defineConfig } from "drizzle-kit"

import { loadEnv, requireDatabaseUrl } from "./scripts/load-env.ts"

loadEnv()

export default defineConfig({
  schema: "./src/schema/console.ts",
  out: "./drizzle/console",
  dialect: "postgresql",
  dbCredentials: {
    url: requireDatabaseUrl("CONSOLE_DATABASE_URL"),
  },
})
