import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "reference",
    name: "Reference",
    description: "API reference status",
    order: 90,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
