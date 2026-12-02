/**
 * Vite plugin that materializes `virtual:thatlad-registry` from in-app
 * extension folders. Extensions are app-local feature folders — thatlad
 * is not a publishable extension marketplace.
 *
 * Loads each extension's `module.ts` (`defineExtension` meta + contribute).
 */
import path from "node:path"
import type { Plugin } from "vite"

import {
  DEFAULT_EXTENSIONS_DIR,
  RESOLVED_VIRTUAL_REGISTRY_ID,
  VIRTUAL_REGISTRY_ID,
} from "../extensions/constants"
import { ExtensionScanner } from "../extensions/scan-extensions"

export interface ThatladVitePluginOptions {
  rootDir?: string
  extensionsDir?: string
}

function toImportPath(filePath: string): string {
  return filePath.split(path.sep).join("/")
}

export function thatladPlugin(options: ThatladVitePluginOptions = {}): Plugin {
  const rootDir = options.rootDir ?? process.cwd()
  const extensionsDir = path.resolve(
    rootDir,
    options.extensionsDir ?? DEFAULT_EXTENSIONS_DIR
  )
  const scanner = new ExtensionScanner()

  return {
    name: "thatlad",
    resolveId(id) {
      if (id === VIRTUAL_REGISTRY_ID) return RESOLVED_VIRTUAL_REGISTRY_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_REGISTRY_ID) return null

      const records = scanner.scan(extensionsDir)
      const imports: string[] = []
      const entries: string[] = []
      const contribRefs: string[] = []

      records.forEach((record, index) => {
        const varName = `mod_${index}`
        imports.push(
          `import ${varName} from "${toImportPath(record.modulePath)}";`
        )
        contribRefs.push(`${varName}.contributions`)

        entries.push(`{
          id: ${varName}.meta.id ?? ${JSON.stringify(record.id)},
          name: ${varName}.meta.name,
          description: ${varName}.meta.description,
          order: ${varName}.meta.order ?? 100,
          icon: ${varName}.meta.icon,
          activitySection: ${varName}.meta.activitySection,
          rightSheetMeta: ${varName}.meta.rightSheet,
          views: ${varName}.views,
          commands: ${varName}.commands ?? [],
        }`)
      })

      return `
${imports.join("\n")}

function mergeContributionMaps(maps) {
  const out = {};
  for (const map of maps) {
    if (!map) continue;
    for (const [key, items] of Object.entries(map)) {
      if (!items?.length) continue;
      out[key] = out[key] ? out[key].concat(items) : items.slice();
    }
  }
  return out;
}

export const registry = {
  extensions: [
    ${entries.join(",\n    ")}
  ],
  contributions: mergeContributionMaps([${contribRefs.join(", ")}]),
};
`
    },
    configureServer(server) {
      server.watcher.add(extensionsDir)
      server.watcher.on("all", (_event, file) => {
        if (file.startsWith(extensionsDir)) {
          const mod = server.moduleGraph.getModuleById(
            RESOLVED_VIRTUAL_REGISTRY_ID
          )
          if (mod) {
            void server.reloadModule(mod)
          }
        }
      })
    },
  }
}
