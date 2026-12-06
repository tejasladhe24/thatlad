import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "quick-start",
    name: "Quick start",
    description: "Install, local stack, and first thatlad commands",
    order: 20,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
