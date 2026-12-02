import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import type { ICliCommand, ICliWriter } from "../ports"

const THATLAD_JSON = `{
  "projectId": "proj_local",
  "name": "{{name}}",
  "platformUrl": "http://127.0.0.1:8787",
  "modules": ["auth", "database", "deployments"],
  "extensionsDir": "./extensions"
}
`

const MAIN_TSX = `import "@workspace/ui/globals.css"

import { registry } from "virtual:thatlad-registry"
import { mountShell } from "@thatlad/framework/shell"

mountShell(document.getElementById("root")!, {
  registry,
  title: "{{name}}",
})
`

const VITE_CONFIG = `import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { thatladPlugin } from "@thatlad/framework/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss(), thatladPlugin({ rootDir: import.meta.dirname })],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:8787",
    },
  },
})
`

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{name}}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`

const SAMPLE_MODULE = `import { defineExtension } from "@thatlad/framework/extensions"

import HelloPage from "./components/hello-page"

export default defineExtension(
  {
    name: "Hello",
    description: "Sample extension",
    order: 10,
  },
  (contribute) => {
    contribute("page", HelloPage)
  }
)
`

const SAMPLE_PAGE = `export default function HelloPage() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-medium">Hello extension</h1>
      <p className="text-muted-foreground text-sm">
        Replace this with your extension UI.
      </p>
    </div>
  )
}
`

export class CreateCommand implements ICliCommand {
  readonly name = "create"

  constructor(private readonly writer: ICliWriter) {}

  async run(args: string[]): Promise<number> {
    const dir = args[0]
    if (!dir) {
      this.writer.error("Usage: thatlad create <dir>")
      return 1
    }

    const root = path.resolve(dir)
    const name = path.basename(root)

    await mkdir(path.join(root, "src"), { recursive: true })
    await mkdir(path.join(root, "extensions", "hello", "components"), {
      recursive: true,
    })

    const render = (value: string) => value.replaceAll("{{name}}", name)

    await writeFile(path.join(root, "thatlad.json"), render(THATLAD_JSON))
    await writeFile(path.join(root, "index.html"), render(INDEX_HTML))
    await writeFile(path.join(root, "vite.config.ts"), VITE_CONFIG)
    await writeFile(path.join(root, "src", "main.tsx"), render(MAIN_TSX))
    await writeFile(
      path.join(root, "extensions", "hello", "module.ts"),
      SAMPLE_MODULE
    )
    await writeFile(
      path.join(root, "extensions", "hello", "components", "hello-page.tsx"),
      SAMPLE_PAGE
    )

    this.writer.info(`Created thatlad app at ${root}`)
    this.writer.info(
      "Next: add package.json deps, then run `thatlad dev` from that directory."
    )
    return 0
  }
}
