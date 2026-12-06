export const VIRTUAL_REGISTRY_ID = "virtual:thatlad-registry" as const
export const RESOLVED_VIRTUAL_REGISTRY_ID = `\0${VIRTUAL_REGISTRY_ID}` as const

export const VIRTUAL_DOCS_REGISTRY_ID = "virtual:thatlad-docs-registry" as const
export const RESOLVED_VIRTUAL_DOCS_REGISTRY_ID =
  `\0${VIRTUAL_DOCS_REGISTRY_ID}` as const

export const DEFAULT_EXTENSIONS_DIR = "extensions" as const
export const DEFAULT_DOCS_DIR = "docs" as const
export const DEFAULT_GATEWAY_PORT = 8787 as const
export const DEFAULT_VITE_PORT = 5173 as const
