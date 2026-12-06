/**
 * Vite plugin that materializes:
 * - `virtual:thatlad-registry` from `extensions/`
 * - `virtual:thatlad-docs-registry` from `docs/` (host + page extensions)
 *
 * Extensions are app-local feature folders — thatlad is not a publishable
 * extension marketplace.
 */
import path from "node:path"
import type { Plugin } from "vite"

import {
  DEFAULT_DOCS_DIR,
  DEFAULT_EXTENSIONS_DIR,
  RESOLVED_VIRTUAL_DOCS_REGISTRY_ID,
  RESOLVED_VIRTUAL_REGISTRY_ID,
  VIRTUAL_DOCS_REGISTRY_ID,
  VIRTUAL_REGISTRY_ID,
} from "../extensions/constants"
import { ExtensionScanner } from "../extensions/scan-extensions"
import { DocsScanner } from "../docs/scan-docs"

export interface ThatladVitePluginOptions {
  rootDir?: string
  extensionsDir?: string
  docsDir?: string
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
  const docsDir = path.resolve(rootDir, options.docsDir ?? DEFAULT_DOCS_DIR)
  const extensionScanner = new ExtensionScanner()
  const docsScanner = new DocsScanner()

  return {
    name: "thatlad",
    resolveId(id) {
      if (id === VIRTUAL_REGISTRY_ID) return RESOLVED_VIRTUAL_REGISTRY_ID
      if (id === VIRTUAL_DOCS_REGISTRY_ID)
        return RESOLVED_VIRTUAL_DOCS_REGISTRY_ID
      return null
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_REGISTRY_ID) {
        return loadExtensionsRegistry(extensionScanner, extensionsDir)
      }
      if (id === RESOLVED_VIRTUAL_DOCS_REGISTRY_ID) {
        return loadDocsRegistry(docsScanner, docsDir)
      }
      return null
    },
    configureServer(server) {
      server.watcher.add(extensionsDir)
      server.watcher.add(docsDir)
      server.watcher.on("all", (_event, file) => {
        if (file.startsWith(extensionsDir)) {
          const mod = server.moduleGraph.getModuleById(
            RESOLVED_VIRTUAL_REGISTRY_ID
          )
          if (mod) void server.reloadModule(mod)
        }
        if (file.startsWith(docsDir)) {
          const mod = server.moduleGraph.getModuleById(
            RESOLVED_VIRTUAL_DOCS_REGISTRY_ID
          )
          if (mod) void server.reloadModule(mod)
        }
      })
    },
  }
}

function loadExtensionsRegistry(
  scanner: ExtensionScanner,
  extensionsDir: string
): string {
  const records = scanner.scan(extensionsDir)
  const imports: string[] = []
  const entries: string[] = []
  const contribRefs: string[] = []

  records.forEach((record, index) => {
    const varName = `mod_${index}`
    imports.push(`import ${varName} from "${toImportPath(record.modulePath)}";`)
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
}

function loadDocsRegistry(scanner: DocsScanner, docsDir: string): string {
  const records = scanner.scan(docsDir)
  const imports: string[] = []
  const pageEntries: string[] = []
  const contribRefs: string[] = []
  let hostExpr = "null"

  records.forEach((record, index) => {
    const varName = `docs_${index}`
    imports.push(`import ${varName} from "${toImportPath(record.modulePath)}";`)
    contribRefs.push(`${varName}.contributions`)

    if (record.kind === "host") {
      hostExpr = `{
        meta: ${varName}.meta,
        contributions: ${varName}.contributions ?? {},
      }`
      return
    }

    pageEntries.push(`{
      id: ${varName}.meta.id ?? ${JSON.stringify(record.id)},
      meta: ${varName}.meta,
      slug: ${varName}.meta.slug !== undefined
        ? ${varName}.meta.slug
        : (${JSON.stringify(record.id)} === "overview" || ${JSON.stringify(record.id)} === "index"
            ? ""
            : ${JSON.stringify(record.id)}),
      order: ${varName}.meta.order ?? 100,
      Page: ${varName}.page,
      contributions: ${varName}.contributions ?? {},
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

export const docsRegistry = {
  host: ${hostExpr},
  pages: [
    ${pageEntries.join(",\n    ")}
  ].filter((page) => typeof page.Page === "function"),
  contributions: mergeContributionMaps([${contribRefs.join(", ")}]),
};
`
}
