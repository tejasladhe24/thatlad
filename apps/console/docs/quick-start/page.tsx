import type { ReactElement } from "react"

import {
  DocsArticle,
  DocsCode,
  DocsH1,
  DocsH2,
  DocsLi,
  DocsOl,
  DocsP,
  DocsPre,
  DocsUl,
} from "@thatlad/framework/docs"

export default function Page(): ReactElement {
  return (
    <DocsArticle>
      <DocsH1>Quick start</DocsH1>
      <DocsP>
        Requires Node matching the repo <DocsCode>.nvmrc</DocsCode> and the
        workspace package manager from the root{" "}
        <DocsCode>package.json</DocsCode>.
      </DocsP>

      <DocsH2>Bootstrap</DocsH2>
      <DocsPre>
        <code>{`nvm use
corepack enable
pnpm install
cp .env.example .env.local
pnpm stack:up
pnpm thatlad help`}</code>
      </DocsPre>
      <DocsP>
        <DocsCode>pnpm stack:up</DocsCode> starts Compose services and applies
        platform migrations for console and app auth databases.
      </DocsP>

      <DocsH2>Local stack</DocsH2>
      <DocsUl>
        <DocsLi>
          Postgres on <DocsCode>5432</DocsCode> (pgvector)
        </DocsLi>
        <DocsLi>
          Redis on <DocsCode>6379</DocsCode>
        </DocsLi>
        <DocsLi>
          RustFS on <DocsCode>9000</DocsCode> (S3-compatible) and UI on{" "}
          <DocsCode>9001</DocsCode>
        </DocsLi>
      </DocsUl>

      <DocsH2>Useful commands</DocsH2>
      <DocsOl>
        <DocsLi>
          <DocsCode>pnpm stack:down</DocsCode> — stop containers
        </DocsLi>
        <DocsLi>
          <DocsCode>pnpm stack:migrate</DocsCode> — re-run migrations
        </DocsLi>
        <DocsLi>
          <DocsCode>pnpm stack:seed</DocsCode> — demo console users
        </DocsLi>
        <DocsLi>
          <DocsCode>pnpm typecheck</DocsCode> — workspace typecheck
        </DocsLi>
      </DocsOl>
    </DocsArticle>
  )
}
