import type { ReactElement } from "react"

import {
  DocsArticle,
  DocsCode,
  DocsH1,
  DocsH2,
  DocsLi,
  DocsP,
  DocsStrong,
  DocsUl,
} from "@thatlad/framework/docs"

export default function Page(): ReactElement {
  return (
    <DocsArticle>
      <DocsH1>thatlad</DocsH1>
      <DocsP>
        thatlad is a unified development and deployment framework plus console
        for building modern web apps — auth, RBAC, BYO database, storage, and
        Cloudflare-first deploys.
      </DocsP>

      <DocsH2>Two planes</DocsH2>
      <DocsP>
        Product language stays split. Mixing the words below is a common source
        of bugs in UI and APIs.
      </DocsP>
      <DocsUl>
        <DocsLi>
          <DocsStrong>Console (Plane A)</DocsStrong> — Organization, Member,
          OrgRole, Project, ConsoleUser, Cloud link
        </DocsLi>
        <DocsLi>
          <DocsStrong>Application (Plane B)</DocsStrong> — Workspace, User,
          WorkspaceRole, ProjectAuth inside a Project
        </DocsLi>
      </DocsUl>

      <DocsH2>What you get</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsCode>@thatlad/framework</DocsCode> — shell, extensions, CLI, and
          gateway
        </DocsLi>
        <DocsLi>
          Layered platform modules (Controller → Manager → Service → DAO)
        </DocsLi>
        <DocsLi>
          Typed client packages for auth, database, vault, and more
        </DocsLi>
        <DocsLi>
          Each app hosts docs at <DocsCode>/docs</DocsCode> via a docs parent
          extension and page extensions under <DocsCode>docs/</DocsCode>
        </DocsLi>
      </DocsUl>
    </DocsArticle>
  )
}
