import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "shell-and-extensions",
    name: "Shell and extensions",
    description: "App shell, views, and contribution points",
    order: 50,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
