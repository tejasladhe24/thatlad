import { defineDocsExtension } from "@thatlad/framework/docs"

import Page from "./page"

export default defineDocsExtension(
  {
    id: "deploy",
    name: "Deploy",
    description: "Cloudflare-first adapters and deploy targets",
    order: 80,
  },
  (contribute) => {
    contribute("docs-page", Page)
  }
)
