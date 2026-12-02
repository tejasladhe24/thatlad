import type { ReactElement } from "react"

export default function VaultSidebar(_props: {
  extensionId: string
}): ReactElement {
  return (
    <div className="flex flex-col gap-2 px-1">
      <p className="text-[11px] text-muted-foreground">
        Vault stores opaque handles for Projects. Full grouped UI ships in
        ticket 22.
      </p>
    </div>
  )
}
