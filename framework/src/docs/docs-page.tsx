import { Link, useParams } from "@tanstack/react-router"
import type { ReactElement } from "react"

import { useDocs } from "./docs-context"
import { DocsArticle, DocsH1, DocsP } from "./prose"

export function DocsIndexPage(): ReactElement {
  return <DocsPageBySlug slug="" />
}

export function DocsSlugPage(): ReactElement {
  const { slug } = useParams({ strict: false }) as { slug?: string }
  return <DocsPageBySlug slug={slug ?? ""} />
}

export function DocsPageBySlug({ slug }: { slug: string }): ReactElement {
  const docs = useDocs()
  const page = docs.getPage(slug)

  if (!page) {
    if (docs.pages.length === 0 && slug === "") {
      return (
        <DocsArticle>
          <DocsH1>Docs</DocsH1>
          <DocsP>
            No documentation is published for this Project yet. Add pages under
            your app docs folder to show them here.
          </DocsP>
          <DocsP>
            <Link
              to={docs.backHref ?? "/"}
              className="text-foreground underline"
            >
              Back to app
            </Link>
          </DocsP>
        </DocsArticle>
      )
    }

    return (
      <DocsArticle>
        <DocsH1>Page not found</DocsH1>
        <DocsP>
          No documentation page matches this path.{" "}
          <Link to={docs.hrefForSlug("")} className="text-foreground underline">
            Back to docs
          </Link>
          .
        </DocsP>
      </DocsArticle>
    )
  }

  const Page = page.Page
  return <Page />
}
