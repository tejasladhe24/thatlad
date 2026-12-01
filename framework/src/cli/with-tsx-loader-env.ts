import { createRequire } from "node:module"

/**
 * Vite 8 loads workspace TS package exports with Node's native ESM resolver,
 * which cannot resolve extensionless relative imports. Preload tsx so
 * `@thatlad/framework/vite` (and its barrel) resolve under `thatlad dev|start`.
 */
export function withTsxLoaderEnv(
  env: NodeJS.ProcessEnv = process.env
): NodeJS.ProcessEnv {
  const require = createRequire(import.meta.url)
  const tsxEsm = require.resolve("tsx/esm")
  const flag = `--import ${JSON.stringify(tsxEsm)}`
  const existing = env.NODE_OPTIONS?.trim() ?? ""
  if (existing.includes("tsx/esm") || existing.includes(tsxEsm)) {
    return { ...env }
  }
  return {
    ...env,
    NODE_OPTIONS: existing ? `${existing} ${flag}` : flag,
  }
}
