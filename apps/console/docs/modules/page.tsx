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
      <DocsH1>Modules</DocsH1>
      <DocsP>
        Platform modules live under <DocsCode>modules/*/server</DocsCode> and
        follow a one-direction layer hierarchy. Dependencies point inward;
        concretes are wired only in a composition root.
      </DocsP>

      <DocsH2>Layers</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsCode>Controller</DocsCode> — HTTP/RPC adapters; parse input, map
          errors, call Manager
        </DocsLi>
        <DocsLi>
          <DocsCode>Manager</DocsCode> — use-case orchestration and
          multi-Service workflows
        </DocsLi>
        <DocsLi>
          <DocsCode>Service</DocsCode> — domain rules and business logic
        </DocsLi>
        <DocsLi>
          <DocsCode>DAO</DocsCode> — persistence and external IO implementing
          repository ports
        </DocsLi>
      </DocsUl>

      <DocsH2>Rules</DocsH2>
      <DocsUl>
        <DocsLi>Prefer constructor injection over service locators</DocsLi>
        <DocsLi>
          Define interfaces / Protocols / traits at the consuming inner layer
        </DocsLi>
        <DocsLi>
          Shared helpers live in utils/ and constants/ — do not copy
        </DocsLi>
        <DocsLi>Hard cap: 500 lines per file</DocsLi>
      </DocsUl>
    </DocsArticle>
  )
}
