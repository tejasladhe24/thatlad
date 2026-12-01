export const CLI_NAME = "thatlad" as const

export const CLI_COMMANDS = ["create", "dev", "build", "start", "help"] as const

export type CliCommand = (typeof CLI_COMMANDS)[number]

export const CLI_HELP = `thatlad — unified framework CLI

Usage:
  thatlad <command> [options]

Commands:
  create <dir>   Scaffold a shell app with ./extensions
  dev [dir]      Start gateway + Vite for a thatlad app
  build          Build project artifact (Phase 3)
  start [dir]    Start gateway + vite preview
  help           Show this help

Config:
  Project config file: thatlad.json (see @thatlad/config)

Example:
  cd apps/console && thatlad dev
`
