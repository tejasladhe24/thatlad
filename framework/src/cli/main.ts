import { runCli } from "./run-cli.ts"

const code = await runCli(process.argv.slice(2))
process.exit(code)
