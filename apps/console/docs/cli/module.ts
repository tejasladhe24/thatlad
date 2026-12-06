import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "cli",
    name: "CLI",
    description: "thatlad help, create, dev, build, and start",
    order: 40,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
