import type { ReactElement } from "react"

import {
  DocsArticle,
  DocsH1,
  DocsH2,
  DocsH3,
  DocsLi,
  DocsP,
  DocsStrong,
  DocsUl,
} from "@thatlad/framework/docs"

export default function Page(): ReactElement {
  return (
    <DocsArticle>
      <DocsH1>Glossary</DocsH1>
      <DocsP>
        Never mix Plane A and Plane B terms. Do not call an Organization a
        “workspace,” a Workspace an “Organization,” or use “tenant” as a product
        keyword for Plane B.
      </DocsP>

      <DocsH2>Plane A — Console</DocsH2>
      <DocsH3>Organization</DocsH3>
      <DocsP>
        Client boundary on the thatlad console (for example ClientA).
      </DocsP>
      <DocsH3>Member</DocsH3>
      <DocsP>
        A ConsoleUser linked to an Organization. A Member may belong to multiple
        Organizations and switch among them.
      </DocsP>
      <DocsH3>OrgRole</DocsH3>
      <DocsP>
        Per-membership role: <DocsStrong>member</DocsStrong> or{" "}
        <DocsStrong>admin</DocsStrong>. Admins can invite, kick, and impersonate
        within that Organization.
      </DocsP>
      <DocsH3>Super admin</DocsH3>
      <DocsP>
        Platform privilege on ConsoleUser (not an OrgRole): admin capabilities
        across all Organizations.
      </DocsP>
      <DocsH3>Project</DocsH3>
      <DocsP>Deployable app owned by an Organization.</DocsP>
      <DocsH3>Cloud link</DocsH3>
      <DocsP>
        Organization-owned connection to a customer cloud account. A Project
        binds 1:1 to one Cloud link for all modules.
      </DocsP>
      <DocsH3>Permission group</DocsH3>
      <DocsP>
        Named Organization-scoped set of catalog permissions. Effective access
        is OrgRole defaults unioned with assigned groups.
      </DocsP>

      <DocsH2>Plane B — Application</DocsH2>
      <DocsUl>
        <DocsLi>
          <DocsStrong>Workspace</DocsStrong> — customer boundary inside a
          Project
        </DocsLi>
        <DocsLi>
          <DocsStrong>User</DocsStrong> — end-user of the Project app (not a
          Member)
        </DocsLi>
        <DocsLi>
          <DocsStrong>WorkspaceRole</DocsStrong> — app RBAC inside a Workspace
        </DocsLi>
        <DocsLi>
          <DocsStrong>ProjectAuth</DocsStrong> — auth config for one Project
        </DocsLi>
      </DocsUl>
    </DocsArticle>
  )
}
