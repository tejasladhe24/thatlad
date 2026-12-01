#!/usr/bin/env node
import { spawnSync } from "node:child_process"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frameworkRoot = path.join(__dirname, "..")
const require = createRequire(import.meta.url)
const tsxCli = require.resolve("tsx/cli")

const result = spawnSync(
  process.execPath,
  [
    tsxCli,
    "--tsconfig",
    path.join(frameworkRoot, "tsconfig.json"),
    path.join(frameworkRoot, "src/cli/main.ts"),
    ...process.argv.slice(2),
  ],
  {
    stdio: "inherit",
    // Keep the caller's cwd so `thatlad dev` resolves the app directory.
    env: process.env,
  }
)

process.exit(result.status ?? 1)
