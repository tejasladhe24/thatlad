import type { ReactElement } from "react"

import {
  DocsArticle,
  DocsCode,
  DocsH1,
  DocsH2,
  DocsLi,
  DocsOl,
  DocsP,
  DocsUl,
} from "@thatlad/framework/docs"

export default function Page(): ReactElement {
  return (
    <DocsArticle>
      <DocsH1>Deploy</DocsH1>
      <DocsP>
        Apps ship as OCI images with cloud adapters. Cloudflare is first; AWS
        ECS and GCP Cloud Run follow. Kubernetes is optional later, not the core
        abstraction.
      </DocsP>

      <DocsH2>Adapter order</DocsH2>
      <DocsOl>
        <DocsLi>Cloudflare</DocsLi>
        <DocsLi>AWS ECS</DocsLi>
        <DocsLi>GCP Cloud Run</DocsLi>
      </DocsOl>

      <DocsH2>Cloud links</DocsH2>
      <DocsP>
        Deploy targets are driven by the Organization{" "}
        <DocsCode>Cloud link</DocsCode> bound 1:1 to a Project. Product vault
        backends follow the same Cloud link (Cloudflare / AWS SM / GCP SM) — not
        file or HashiCorp product backends.
      </DocsP>

      <DocsH2>Status</DocsH2>
      <DocsUl>
        <DocsLi>
          Console surfaces and local stack ship before the real Cloudflare
          adapter / <DocsCode>thatlad build</DocsCode> path
        </DocsLi>
        <DocsLi>
          Integration lands on <DocsCode>dev</DocsCode> via pull requests;
          promote <DocsCode>dev → main</DocsCode> only with a deployment PR
        </DocsLi>
      </DocsUl>
    </DocsArticle>
  )
}
