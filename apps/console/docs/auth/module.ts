import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "auth",
    name: "Auth",
    description: "Platform-hosted auth and Project BYO databases",
    order: 70,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
