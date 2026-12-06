import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "overview",
    name: "Overview",
    description: "What thatlad is and how the pieces fit together",
    slug: "",
    order: 10,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
