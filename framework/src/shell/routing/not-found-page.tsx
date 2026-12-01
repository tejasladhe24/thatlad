import type { ReactElement } from "react"

export type NotFoundPageProps = {
  title?: string
}

export function NotFoundPage({
  title = "thatlad",
}: NotFoundPageProps): ReactElement {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-background p-6 text-foreground"
      data-slot="not-found"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Not found</h1>
      <p className="text-sm text-muted-foreground">
        This path is not a known {title} workspace view.
      </p>
      <a
        href="/"
        className="mt-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
      >
        Back to Home
      </a>
    </div>
  )
}
