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
      <DocsH1>thatlad CLI</DocsH1>
      <DocsP>
        The <DocsCode>thatlad</DocsCode> binary ships with{" "}
        <DocsCode>@thatlad/framework</DocsCode>. From the monorepo root you can
        also run <DocsCode>pnpm thatlad …</DocsCode>.
      </DocsP>

      <DocsH2>Commands</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsCode>thatlad help</DocsCode> — list commands and usage
        </DocsLi>
        <DocsLi>
          <DocsCode>thatlad create</DocsCode> — scaffold a shell + extensions
          app
        </DocsLi>
        <DocsLi>
          <DocsCode>thatlad dev</DocsCode> — local development for a Project app
        </DocsLi>
        <DocsLi>
          <DocsCode>thatlad build</DocsCode> — production build (adapters land
          later)
        </DocsLi>
        <DocsLi>
          <DocsCode>thatlad start</DocsCode> — run a built app
        </DocsLi>
      </DocsUl>

      <DocsH2>Config</DocsH2>
      <DocsP>
        Project apps use <DocsCode>thatlad.json</DocsCode> for module selection
        and the extensions directory. The Vite plugin{" "}
        <DocsCode>thatladPlugin</DocsCode> materializes{" "}
        <DocsCode>virtual:thatlad-registry</DocsCode> from in-app{" "}
        <DocsCode>extensions/</DocsCode> folders.
      </DocsP>
    </DocsArticle>
  )
}
