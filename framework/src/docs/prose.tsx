import { cn } from "@workspace/ui/lib/utils"
import {
  createElement,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react"

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
}

function textFromChildren(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children)
  }
  if (Array.isArray(children)) {
    return children.map(textFromChildren).join("")
  }
  return ""
}

function Heading({
  as,
  className,
  children,
  id,
  ...props
}: {
  as: "h1" | "h2" | "h3" | "h4"
  className?: string
  children?: ReactNode
  id?: string
} & ComponentPropsWithoutRef<"h1">): ReactElement {
  const resolvedId = id ?? slugify(textFromChildren(children))
  return createElement(
    as,
    {
      id: resolvedId,
      className: cn("scroll-mt-20 font-medium tracking-tight", className),
      ...props,
    },
    <a
      href={`#${resolvedId}`}
      className="text-inherit no-underline hover:underline"
    >
      {children}
    </a>
  )
}

export function DocsH1({
  className,
  ...props
}: ComponentPropsWithoutRef<"h1">): ReactElement {
  return (
    <Heading
      as="h1"
      className={cn("mb-3 text-3xl text-foreground", className)}
      {...props}
    />
  )
}

export function DocsH2({
  className,
  ...props
}: ComponentPropsWithoutRef<"h2">): ReactElement {
  return (
    <Heading
      as="h2"
      className={cn(
        "mt-10 mb-3 border-b border-border pb-2 text-xl text-foreground",
        className
      )}
      {...props}
    />
  )
}

export function DocsH3({
  className,
  ...props
}: ComponentPropsWithoutRef<"h3">): ReactElement {
  return (
    <Heading
      as="h3"
      className={cn("mt-6 mb-2 text-base text-foreground", className)}
      {...props}
    />
  )
}

export function DocsP({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">): ReactElement {
  return (
    <p
      className={cn(
        "mb-4 text-sm leading-relaxed text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function DocsUl({
  className,
  ...props
}: ComponentPropsWithoutRef<"ul">): ReactElement {
  return (
    <ul
      className={cn(
        "mb-4 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function DocsOl({
  className,
  ...props
}: ComponentPropsWithoutRef<"ol">): ReactElement {
  return (
    <ol
      className={cn(
        "mb-4 list-decimal space-y-1.5 ps-5 text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function DocsLi({
  className,
  ...props
}: ComponentPropsWithoutRef<"li">): ReactElement {
  return <li className={cn("leading-relaxed", className)} {...props} />
}

export function DocsCode({
  className,
  ...props
}: ComponentPropsWithoutRef<"code">): ReactElement {
  return (
    <code
      className={cn(
        "rounded-none bg-muted px-1 py-0.5 font-mono text-[0.8em] text-foreground",
        className
      )}
      {...props}
    />
  )
}

export function DocsPre({
  className,
  ...props
}: ComponentPropsWithoutRef<"pre">): ReactElement {
  return (
    <pre
      className={cn(
        "mb-4 overflow-x-auto border border-border bg-muted/40 p-3 font-mono text-xs text-foreground",
        className
      )}
      {...props}
    />
  )
}

export function DocsStrong({
  className,
  ...props
}: ComponentPropsWithoutRef<"strong">): ReactElement {
  return (
    <strong
      className={cn("font-medium text-foreground", className)}
      {...props}
    />
  )
}

export function DocsArticle({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}): ReactElement {
  return (
    <article
      data-slot="docs-article"
      className={cn("max-w-3xl min-w-0", className)}
    >
      {children}
    </article>
  )
}
