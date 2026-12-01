import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { extensionMetaSchema } from "./meta-schema.ts"
import type { ExtensionRecord } from "./types.ts"
import {
  EXTENSION_VIEW_FILE_STEMS,
  EXTENSION_VIEW_NAMES,
  type ExtensionViewName,
} from "./view-names.ts"

function resolveExisting(base: string, candidates: string[]): string | null {
  for (const candidate of candidates) {
    const full = path.join(base, candidate)
    if (existsSync(full)) return full
  }
  return null
}

function resolveViewPath(
  rootDir: string,
  view: ExtensionViewName
): string | null {
  const stem = EXTENSION_VIEW_FILE_STEMS[view]
  return resolveExisting(rootDir, [
    `ui/${stem}.tsx`,
    `ui/${stem}.ts`,
    `ui/${stem}.jsx`,
    `ui/${stem}.js`,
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
      const metaPath = path.join(rootDir, "meta.json")
      if (!existsSync(metaPath)) continue

      const raw: unknown = JSON.parse(readFileSync(metaPath, "utf8"))
      const meta = extensionMetaSchema.parse(raw)
      const id = meta.id ?? entry.name

      const viewPaths: Partial<Record<ExtensionViewName, string>> = {}
      for (const view of EXTENSION_VIEW_NAMES) {
        const resolved = resolveViewPath(rootDir, view)
        if (resolved) viewPaths[view] = resolved
      }

      records.push({
        id,
        rootDir,
        meta: { ...meta, id },
        viewPaths,
        apiHandlerPath: resolveExisting(rootDir, [
          "api/handler.ts",
          "api/handler.js",
        ]),
      })
    }

    return records.sort(
      (a, b) =>
        (a.meta.order ?? 100) - (b.meta.order ?? 100) ||
        a.id.localeCompare(b.id)
    )
  }
}
