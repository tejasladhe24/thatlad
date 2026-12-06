import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "modules",
    name: "Modules",
    description: "Controller → Manager → Service → DAO layout",
    order: 60,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
