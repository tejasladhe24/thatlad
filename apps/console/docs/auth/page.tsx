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
      <DocsH1>Auth model</DocsH1>
      <DocsP>
        Auth is Clerk-like: the platform hosts auth databases. Project BYO
        Postgres is for business data only.
      </DocsP>

      <DocsH2>Platform auth DBs</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsCode>consoleAuth</DocsCode> — ConsoleUser / Plane A sessions
        </DocsLi>
        <DocsLi>
          <DocsCode>appAuth</DocsCode> — Project app users / Plane B sessions
        </DocsLi>
      </DocsUl>
      <DocsP>
        One auth module serves both planes — not two separate auth deployments.
      </DocsP>

      <DocsH2>Project database</DocsH2>
      <DocsP>
        A Project may bind a customer-owned database for application tables.
        Those tables reference <DocsCode>user_id</DocsCode> /{" "}
        <DocsCode>workspace_id</DocsCode> as foreign keys into platform auth
        identity — they do not own the auth schema.
      </DocsP>
    </DocsArticle>
  )
}
