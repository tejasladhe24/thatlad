import path from "node:path"
import type { Plugin } from "vite"

import {
  DEFAULT_EXTENSIONS_DIR,
  RESOLVED_VIRTUAL_REGISTRY_ID,
  VIRTUAL_REGISTRY_ID,
} from "../extensions/constants.ts"
import { ExtensionScanner } from "../extensions/scan-extensions.ts"
import { EXTENSION_VIEW_NAMES } from "../extensions/view-names.ts"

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

      records.forEach((record, index) => {
        const viewEntries: string[] = []

        for (const view of EXTENSION_VIEW_NAMES) {
          const viewPath = record.viewPaths[view]
          if (!viewPath) continue
          const varName = `view_${index}_${view.replace(/-/g, "_")}`
          imports.push(
            `import ${varName} from "${toImportPath(viewPath)}";`
          )
          viewEntries.push(`${JSON.stringify(view)}: ${varName}`)
        }

        entries.push(`{
          id: ${JSON.stringify(record.id)},
          name: ${JSON.stringify(record.meta.name)},
          description: ${JSON.stringify(record.meta.description)},
          order: ${record.meta.order ?? 100},
          icon: ${JSON.stringify(record.meta.icon)},
          activitySection: ${JSON.stringify(record.meta.activitySection)},
          rightSheetMeta: ${JSON.stringify(record.meta.rightSheet)},
          views: { ${viewEntries.join(", ")} },
        }`)
      })

      return `
${imports.join("\n")}

export const registry = {
  extensions: [
    ${entries.join(",\n    ")}
  ],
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
