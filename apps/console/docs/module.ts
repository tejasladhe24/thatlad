import { defineDocsHost } from "@thatlad/framework/docs"

/**
 * Console docs parent extension — Mintlify-like shell for framework + console
 * documentation. Page extensions live in `docs/<id>/module.ts`.
 */
export default defineDocsHost({
  id: "docs",
  name: "Docs",
  title: "thatlad docs",
  description: "Framework and console documentation",
})
