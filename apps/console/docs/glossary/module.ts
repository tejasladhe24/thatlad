import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "glossary",
    name: "Glossary",
    description: "Plane A and Plane B product terms",
    order: 30,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
