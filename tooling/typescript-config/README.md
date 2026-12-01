# `@tooling/typescript-config`

Shared TypeScript configs for thatlad.

| Config               | Use for                                                 |
| -------------------- | ------------------------------------------------------- |
| `base.json`          | Shared strict defaults (do not extend directly in apps) |
| `library.json`       | `packages/*` typed libraries/clients                    |
| `module-server.json` | `modules/*/server`                                      |
| `node-app.json`      | `framework` and Node CLIs                               |
| `react-app.json`     | `apps/*` Vite React apps (`tsconfig.app.json`)          |
| `react-library.json` | React component libraries (`packages/ui`)               |
| `vite-node.json`     | `vite.config.ts` (`tsconfig.node.json`)                 |

## Required in every package

`baseUrl` / `paths` are **not** in these templates — TypeScript resolves them relative to the config file that defines them. Each package must set:

```json
{
  "extends": "@tooling/typescript-config/library.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"]
}
```

## Import rules

- Use `@/...` for in-package imports (never `../..`)
- Never use `.js`, `.ts`, or `.tsx` suffixes in TypeScript import/export paths (extensionless relative imports; `allowImportingTsExtensions` is off)
- Workspace packages stay as `@thatlad/...` / `@workspace/...`

## Library packages (`packages/*`)

Source may use `@/`. Consumers typecheck against emitted `dist/*.d.ts`.

After `tsc -b`, run:

```bash
node tooling/typescript-config/rewrite-dts-aliases.mjs packages/config
```

(wired as `pnpm run build:types` in each library) so declaration files use relative imports.
