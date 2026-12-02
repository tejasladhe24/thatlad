/**
 * Discovers in-app extension folders under `extensionsDir`.
 * Each folder is a first-party feature of the host app — not a marketplace package.
 *
 * Contribution contract: `module.ts` that default-exports
 * `defineExtension(meta, (contribute) => { … })`.
 * Platform HTTP APIs live under modules (e.g. modules/auth/server) via gateway
 * composition — not per-extension api/handler files.
 */
import { existsSync, readdirSync } from "node:fs"
import path from "node:path"

import type { ExtensionRecord } from "./types"

function resolveExisting(base: string, candidates: string[]): string | null {
  for (const candidate of candidates) {
    const full = path.join(base, candidate)
    if (existsSync(full)) return full
  }
  return null
}

function resolveModulePath(rootDir: string): string | null {
  return resolveExisting(rootDir, [
    "module.ts",
    "module.tsx",
    "module.js",
    "module.jsx",
  ])
}

export class ExtensionScanner {
  scan(extensionsDir: string): ExtensionRecord[] {
    const absoluteDir = path.resolve(extensionsDir)
    if (!existsSync(absoluteDir)) {
      return []
    }

    const entries = readdirSync(absoluteDir, { withFileTypes: true })
    const records: ExtensionRecord[] = []

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue

      const rootDir = path.join(absoluteDir, entry.name)
      const modulePath = resolveModulePath(rootDir)
      if (!modulePath) continue

      records.push({
        id: entry.name,
        rootDir,
        modulePath,
      })
    }

    return records.sort((a, b) => a.id.localeCompare(b.id))
  }
}
