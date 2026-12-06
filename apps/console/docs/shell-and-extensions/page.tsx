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
      <DocsH1>Shell and extensions</DocsH1>
      <DocsP>
        The framework shell hosts chrome and routes. Apps register extensions
        that contribute views and commands — not a publishable marketplace.
      </DocsP>

      <DocsH2>Built-in routes</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsCode>/</DocsCode> — home / dashboard
        </DocsLi>
        <DocsLi>
          <DocsCode>/settings</DocsCode> — settings contributions
        </DocsLi>
        <DocsLi>
          <DocsCode>/extensions</DocsCode> — extension manager
        </DocsLi>
        <DocsLi>
          <DocsCode>/ext/&lt;id&gt;</DocsCode> — extension page views
        </DocsLi>
        <DocsLi>
          <DocsCode>/docs</DocsCode> — docs host + page extensions
          (Mintlify-like shell)
        </DocsLi>
      </DocsUl>

      <DocsH2>View kinds</DocsH2>
      <DocsP>
        Extensions contribute UI through named view slots:{" "}
        <DocsCode>page</DocsCode>, <DocsCode>sidebar</DocsCode>,{" "}
        <DocsCode>right-sidebar</DocsCode>, <DocsCode>right-sheet</DocsCode>,{" "}
        <DocsCode>settings</DocsCode>, <DocsCode>topbar</DocsCode>, and{" "}
        <DocsCode>status</DocsCode>.
      </DocsP>

      <DocsH2>Define an extension</DocsH2>
      <DocsP>
        Use <DocsCode>defineExtension</DocsCode> in an app-local{" "}
        <DocsCode>extensions/&lt;id&gt;/module.ts</DocsCode>. Feature code can
        also declare contribution points with{" "}
        <DocsCode>defineContributionPoint</DocsCode> for typed host hooks (for
        example list actions or error messages).
      </DocsP>
    </DocsArticle>
  )
}
