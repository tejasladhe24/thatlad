#!/usr/bin/env node
/**
 * Rewrites `@/` imports in emitted `.d.ts` files to relative paths so
 * consuming packages can typecheck against declaration output.
 */
import fs from "node:fs"
import path from "node:path"

const packageRoot = path.resolve(process.argv[2] ?? ".")
const distRoot = path.join(packageRoot, "dist")

if (!fs.existsSync(distRoot)) {
  console.error(`No dist/ at ${distRoot}`)
  process.exit(1)
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (entry.name.endsWith(".d.ts")) out.push(full)
  }
  return out
}

const importRe =
  /(from\s+|export\s+\*\s+from\s+|export\s+\{[^}]*\}\s+from\s+)(["'])(@\/[^"']+)\2/g

let changed = 0
for (const file of walk(distRoot)) {
  const src = fs.readFileSync(file, "utf8")
  const next = src.replace(importRe, (match, prefix, quote, spec) => {
    const absTarget = path.resolve(distRoot, spec.slice(2))
    let rel = path
      .relative(path.dirname(file), absTarget)
      .split(path.sep)
      .join("/")
    if (!rel.startsWith(".")) rel = `./${rel}`
    return `${prefix}${quote}${rel}${quote}`
  })
  if (next !== src) {
    fs.writeFileSync(file, next)
    changed++
  }
}

console.log(
  `rewrote @/ aliases in ${changed} declaration file(s) under ${path.relative(process.cwd(), distRoot) || "."}`
)
