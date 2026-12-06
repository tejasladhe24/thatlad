/**
 * Discovers the docs host (`docs/module.ts`) and page extensions
 * (`docs/<id>/module.ts`). Separate from shell `extensions/` — docs pages
 * never enter the activity rail.
 */
import { existsSync, readdirSync } from "node:fs"
import path from "node:path"

export type DocsScanRecord = {
  id: string
  rootDir: string
  modulePath: string
  kind: "host" | "page"
}

function resolveModulePath(rootDir: string): string | null {
  for (const candidate of [
    "module.ts",
    "module.tsx",
    "module.js",
    "module.jsx",
  ]) {
    const full = path.join(rootDir, candidate)
    if (existsSync(full)) return full
  }
  return null
}

export class DocsScanner {
  scan(docsDir: string): DocsScanRecord[] {
    const absoluteDir = path.resolve(docsDir)
    if (!existsSync(absoluteDir)) {
      return []
    }

    const records: DocsScanRecord[] = []
    const hostModule = resolveModulePath(absoluteDir)
    if (hostModule) {
      records.push({
        id: "docs",
        rootDir: absoluteDir,
        modulePath: hostModule,
        kind: "host",
      })
    }

    const entries = readdirSync(absoluteDir, { withFileTypes: true })
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue
      const rootDir = path.join(absoluteDir, entry.name)
      const modulePath = resolveModulePath(rootDir)
      if (!modulePath) continue
      records.push({
        id: entry.name,
        rootDir,
        modulePath,
        kind: "page",
      })
    }

    return records.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "host" ? -1 : 1
      return a.id.localeCompare(b.id)
    })
  }
}
