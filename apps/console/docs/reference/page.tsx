import type { ReactElement } from "react"

import {
  DocsArticle,
  DocsCode,
  DocsH1,
  DocsH2,
  DocsLi,
  DocsP,
  DocsUl,
} from "@thatlad/framework/docs"

export default function Page(): ReactElement {
  return (
    <DocsArticle>
      <DocsH1>Reference</DocsH1>
      <DocsP>
        Generated TypeScript API reference is not available yet. Until then, use
        the package entry points and source types in the monorepo.
      </DocsP>

      <DocsH2>Framework exports</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsCode>@thatlad/framework</DocsCode> — CLI, config loader, gateway
        </DocsLi>
        <DocsLi>
          <DocsCode>@thatlad/framework/shell</DocsCode> — AppRouter,
          ThemeProvider, shell chrome
        </DocsLi>
        <DocsLi>
          <DocsCode>@thatlad/framework/extensions</DocsCode> — defineExtension,
          contribution points
        </DocsLi>
        <DocsLi>
          <DocsCode>@thatlad/framework/client</DocsCode> — platform client
          providers
        </DocsLi>
        <DocsLi>
          <DocsCode>@thatlad/framework/vite</DocsCode> — thatladPlugin
        </DocsLi>
        <DocsLi>
          <DocsCode>@thatlad/framework/docs</DocsCode> — docs chrome (Project{" "}
          <DocsCode>/docs</DocsCode> + this site)
        </DocsLi>
      </DocsUl>
    </DocsArticle>
  )
}
