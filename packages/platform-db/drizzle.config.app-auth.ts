import { defineConfig } from "drizzle-kit"

import { loadEnv, requireDatabaseUrl } from "./scripts/load-env.ts"

loadEnv()

export default defineConfig({
  schema: "./src/schema/app-auth.ts",
  out: "./drizzle/app-auth",
  dialect: "postgresql",
  dbCredentials: {
    url: requireDatabaseUrl("APP_AUTH_DATABASE_URL"),
  },
})
